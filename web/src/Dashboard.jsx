import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardView from './DashboardView';

export default function Dashboard() {
  const [utente, setUtente] = useState(null);
  const [richieste, setRichieste] = useState([]);
  const [categorie, setCategorie] = useState([]);
  const [categoriaId, setCategoriaId] = useState('');
  const [dataInizio, setDataInizio] = useState('');
  const [dataFine, setDataFine] = useState('');
  const [motivazione, setMotivazione] = useState('');
  const [errore, setErrore] = useState('');
  const [messaggio, setMessaggio] = useState('');
  const [caricamento, setCaricamento] = useState(true);
  const [invioInCorso, setInvioInCorso] = useState(false);

  const navigate = useNavigate();
  const BASE_URL = 'http://localhost:3000/api';

  const fetchConToken = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return null;
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (response.status === 401) {
      localStorage.removeItem('token');
      navigate('/login');
      return null;
    }

    const text = await response.text();
    const data = text ? JSON.parse(text) : {};

    if (!response.ok) {
      throw new Error(data.errore || data.message || 'Errore nella richiesta');
    }

    return data;
  };

  const caricaDati = async () => {
    setErrore('');
    setCaricamento(true);
    try {
      const [datiUtente, datiRichieste, datiCategorie] = await Promise.all([
        fetchConToken('/utenti/me'),
        fetchConToken('/richieste'),
        fetchConToken('/categorie'),
      ]);

      if (datiUtente) setUtente(datiUtente);
      if (datiRichieste) setRichieste(datiRichieste);
      if (datiCategorie && Array.isArray(datiCategorie)) {
        setCategorie(datiCategorie);
        if (datiCategorie.length > 0 && !categoriaId) {
          setCategoriaId(datiCategorie[0].categoria_id ?? datiCategorie[0].id);
        }
      }
    } catch (err) {
      setErrore(err.message);
    } finally {
      setCaricamento(false);
    }
  };

  useEffect(() => {
    caricaDati();
  }, []);

  const handleNuovaRichiesta = async (e) => {
    e.preventDefault();
    setErrore('');
    setMessaggio('');
    setInvioInCorso(true);

    try {
      await fetchConToken('/richieste', {
        method: 'POST',
        body: JSON.stringify({
          dataInizio,
          dataFine,
          categoriaId: Number(categoriaId),
          motivazione,
        }),
      });

      setMessaggio('Richiesta inviata con successo! Ora è in attesa di valutazione.');
      setDataInizio('');
      setDataFine('');
      setMotivazione('');
      await caricaDati();
    } catch (err) {
      setErrore(err.message);
    } finally {
      setInvioInCorso(false);
    }
  };

  const handleValutaRichiesta = async (id, azione) => {
    setErrore('');
    setMessaggio('');

    try {
      await fetchConToken(`/richieste/${id}/${azione}`, {
        method: 'PUT',
      });

      setMessaggio(
        azione === 'approva'
          ? 'Richiesta approvata con successo.'
          : 'Richiesta rifiutata.'
      );
      await caricaDati();
    } catch (err) {
      setErrore(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <DashboardView
      utente={utente}
      isResponsabile={utente?.ruolo === 'Responsabile'}
      richieste={richieste}
      categorie={categorie}
      categoriaId={categoriaId}
      setCategoriaId={setCategoriaId}
      dataInizio={dataInizio}
      setDataInizio={setDataInizio}
      dataFine={dataFine}
      setDataFine={setDataFine}
      motivazione={motivazione}
      setMotivazione={setMotivazione}
      errore={errore}
      setErrore={setErrore}
      messaggio={messaggio}
      setMessaggio={setMessaggio}
      caricamento={caricamento}
      invioInCorso={invioInCorso}
      onNuovaRichiesta={handleNuovaRichiesta}
      onValutaRichiesta={handleValutaRichiesta}
      onLogout={handleLogout}
    />
  );
}