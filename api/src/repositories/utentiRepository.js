import { pool } from '../config/db.js';

export async function trovaPerId(id) {
  const [rows] = await pool.query(
    'SELECT utente_id, nome, cognome, email, ruolo FROM utenti WHERE utente_id = ?',
    [id]
  );
  return rows[0];
}

export async function trovaPerEmailConHash(email) {
  const [rows] = await pool.query(
    'SELECT utente_id, email, ruolo, password_hash FROM utenti WHERE LOWER(email) = LOWER(?)',
    [email]
  );
  return rows[0];
}

export async function inserisci({ nome, cognome, email, passwordHash }) {
  const [result] = await pool.query(
    `INSERT INTO utenti (nome, cognome, email, password_hash)
     VALUES (?, ?, ?, ?)`,
    [nome, cognome, email, passwordHash]
  );

  const [rows] = await pool.query(
    `SELECT utente_id, nome, cognome, email, ruolo
     FROM utenti
     WHERE utente_id = ?`,
    [result.insertId]
  );

  return rows[0];
}