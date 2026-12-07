import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errore, setErrore] = useState('');
  const [caricamento, setCaricamento] = useState(false);

  const navigate = useNavigate();
  const BASE_URL = 'http://localhost:3000/api';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrore('');
    setCaricamento(true);

    try {
      const response = await fetch(`${BASE_URL}/utenti/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.errore || data.message || 'Credenziali non valide');
      }

      localStorage.setItem('token', data.token);
      navigate('/dashboard');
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
          <h1 className="auth-title">Bentornato</h1>
          <p className="auth-subtitle">Accedi al Portale Permessi per gestire le tue richieste</p>
        </div>

        {errore && (
          <div className="auth-alert auth-alert-error">
            ⚠️ {errore}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="auth-group">
            <label className="auth-label">Email aziendale</label>
            <input
              className="auth-input"
              type="email"
              placeholder="nome.cognome@azienda.it"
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
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={caricamento} className="auth-btn">
            {caricamento ? 'Accesso in corso...' : 'Accedi'}
          </button>
        </form>

        <div className="auth-footer">
          Non hai ancora un account?{' '}
          <Link to="/registrazione" className="auth-link">
            Registrati ora
          </Link>
        </div>
      </div>
    </div>
  );
}