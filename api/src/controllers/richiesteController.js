import * as richiesteService from '../services/richiesteService.js';
import { leggiId } from '../utils/validazione.js';

export async function elenco(req, res) {
  res.json(await richiesteService.elenco(req.utente));
}

export async function daApprovare(req, res) {
  res.json(await richiesteService.daApprovare());
}

export async function dettaglio(req, res) {
  res.json(await richiesteService.dettaglio(leggiId(req.params.id), req.utente));
}

export async function crea(req, res) {
  res.status(201).json(await richiesteService.crea(req.body ?? {}, req.utente));
}

export async function modifica(req, res) {
  res.json(await richiesteService.modifica(leggiId(req.params.id), req.body ?? {}, req.utente));
}

export async function elimina(req, res) {
  await richiesteService.elimina(leggiId(req.params.id), req.utente);
  res.status(204).end();
}

export async function approva(req, res) {
  res.json(await richiesteService.approva(leggiId(req.params.id), req.utente));
}

export async function rifiuta(req, res) {
  res.json(await richiesteService.rifiuta(leggiId(req.params.id), req.utente));
}
