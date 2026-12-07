import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';

export default function Register() {
  const [nome, setNome] = useState('');
  const [cognome, setCognome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errore, setErrore] = useState('');
  const [messaggio, setMessaggio] = useState('');
  const [caricamento, setCaricamento] = useState(false);

  const navigate = useNavigate();
  const BASE_URL = 'http://localhost:3000/api';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrore('');
    setMessaggio('');
    setCaricamento(true);

    try {
      const response = await fetch(`${BASE_URL}/utenti/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ nome, cognome, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.errore || data.message || 'Errore durante la registrazione');
      }

      setMessaggio('Account creato con successo! Reindirizzamento al login...');
      setTimeout(() => {
        navigate('/login');
      }, 1200);
    } catch (err) {
      setErrore(err.message);
    } finally {
      setCaricamento(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Crea un account</h1>
          <p className="auth-subtitle">Registrati per inviare e monitorare i tuoi permessi</p>
        </div>

        {errore && (
          <div className="auth-alert auth-alert-error">
            ⚠️ {errore}
          </div>
        )}

        {messaggio && (
          <div className="auth-alert auth-alert-success">
            ✅ {messaggio}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="auth-row">
            <div className="auth-group">
              <label className="auth-label">Nome</label>
              <input
                className="auth-input"
                type="text"
                placeholder="Mario"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>

            <div className="auth-group">
              <label className="auth-label">Cognome</label>
              <input
                className="auth-input"
                type="text"
                placeholder="Rossi"
                value={cognome}
                onChange={(e) => setCognome(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-group">
            <label className="auth-label">Email aziendale</label>
            <input
              className="auth-input"
              type="email"
              placeholder="mario.rossi@azienda.it"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-group">
            <label className="auth-label">Password</label>
            <input
              className="auth-input"
              type="password"
              placeholder="Minimo 6 caratteri"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={caricamento} className="auth-btn">
            {caricamento ? 'Creazione account...' : 'Registrati'}
          </button>
        </form>

        <div className="auth-footer">
          Hai già un account?{' '}
          <Link to="/login" className="auth-link">
            Accedi
          </Link>
        </div>
      </div>
    </div>
  );
}