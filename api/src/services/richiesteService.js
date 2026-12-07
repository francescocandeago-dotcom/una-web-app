import * as richiesteRepository from '../repositories/richiesteRepository.js';
import * as categorieRepository from '../repositories/categorieRepository.js';
import { ErroreHttp } from '../utils/ErroreHttp.js';
import { isDataValida, isIdValido } from '../utils/validazione.js';

const IN_ATTESA = 'In attesa';
const LUNGHEZZA_MASSIMA_MOTIVAZIONE = 500;

function mappaRichiesta(richiesta) {
  return {
    id: richiesta.richiesta_id,
    dataRichiesta: richiesta.data_richiesta,
    dataInizio: richiesta.data_inizio,
    dataFine: richiesta.data_fine,
    categoria: { id: richiesta.categoria_id, descrizione: richiesta.categoria },
    motivazione: richiesta.motivazione,
    stato: richiesta.stato,
    utente: { id: richiesta.utente_id, nome: richiesta.nome, cognome: richiesta.cognome },
    dataValutazione: richiesta.data_valutazione,
    utenteValutazioneId: richiesta.utente_valutazione_id,
  };
}

function isResponsabile(utente) {
  return utente.ruolo === 'Responsabile';
}

async function trovaVisibile(id, utente) {
  const richiesta = await richiesteRepository.trovaPerId(id);
  if (!richiesta || (!isResponsabile(utente) && richiesta.utente_id !== utente.id)) {
    throw new ErroreHttp(404, 'Richiesta non trovata');
  }
  return richiesta;
}

async function trovaMappata(id) {
  return mappaRichiesta(await richiesteRepository.trovaPerId(id));
}

async function validaDati({ dataInizio, dataFine, categoriaId, motivazione }) {
  if (!isDataValida(dataInizio) || !isDataValida(dataFine)) {
    throw new ErroreHttp(400, 'dataInizio e dataFine sono obbligatorie nel formato AAAA-MM-GG');
  }
  if (dataFine < dataInizio) {
    throw new ErroreHttp(400, 'dataFine non può precedere dataInizio');
  }
  if (!isIdValido(categoriaId)) {
    throw new ErroreHttp(400, 'categoriaId deve essere un intero positivo');
  }
  if (typeof motivazione !== 'string' || motivazione.trim() === '') {
    throw new ErroreHttp(400, 'La motivazione è obbligatoria');
  }
  if (motivazione.trim().length > LUNGHEZZA_MASSIMA_MOTIVAZIONE) {
    throw new ErroreHttp(400, `La motivazione può avere al massimo ${LUNGHEZZA_MASSIMA_MOTIVAZIONE} caratteri`);
  }
  if (!(await categorieRepository.esiste(categoriaId))) {
    throw new ErroreHttp(400, 'Categoria non esistente');
  }
  return { dataInizio, dataFine, categoriaId, motivazione: motivazione.trim() };
}

export async function elenco(utente) {
  const richieste = isResponsabile(utente)
    ? await richiesteRepository.trovaTutte()
    : await richiesteRepository.trovaPerUtente(utente.id);
  return richieste.map(mappaRichiesta);
}

export async function daApprovare() {
  const richieste = await richiesteRepository.trovaInAttesa();
  return richieste.map(mappaRichiesta);
}

export async function dettaglio(id, utente) {
  return mappaRichiesta(await trovaVisibile(id, utente));
}

export async function crea(dati, utente) {
  const valori = await validaDati(dati);
  const id = await richiesteRepository.inserisci({ ...valori, utenteId: utente.id });
  return trovaMappata(id);
}

export async function modifica(id, dati, utente) {
  const richiesta = await trovaVisibile(id, utente);
  if (richiesta.utente_id !== utente.id) {
    throw new ErroreHttp(403, 'Puoi modificare solo le tue richieste');
  }
  if (richiesta.stato !== IN_ATTESA) {
    throw new ErroreHttp(409, 'La richiesta è già stata valutata e non può essere modificata');
  }

  const valori = await validaDati(dati);
  if (!(await richiesteRepository.aggiornaInAttesa(id, valori))) {
    throw new ErroreHttp(409, 'La richiesta è già stata valutata e non può essere modificata');
  }
  return trovaMappata(id);
}

export async function elimina(id, utente) {
  const richiesta = await trovaVisibile(id, utente);

  if (isResponsabile(utente)) {
    await richiesteRepository.elimina(id);
    return;
  }

  if (richiesta.stato !== IN_ATTESA || !(await richiesteRepository.eliminaInAttesa(id))) {
    throw new ErroreHttp(409, 'La richiesta è già stata valutata: solo un responsabile può eliminarla');
  }
}

async function valuta(id, nuovoStato, utente) {
  const richiesta = await richiesteRepository.trovaPerId(id);
  if (!richiesta) {
    throw new ErroreHttp(404, 'Richiesta non trovata');
  }
  if (
    richiesta.stato !== IN_ATTESA ||
    !(await richiesteRepository.valutaInAttesa(id, nuovoStato, utente.id))
  ) {
    throw new ErroreHttp(409, 'La richiesta è già stata valutata');
  }
  return trovaMappata(id);
}

export function approva(id, utente) {
  return valuta(id, 'Approvato', utente);
}

export function rifiuta(id, utente) {
  return valuta(id, 'Rifiutato', utente);
}
