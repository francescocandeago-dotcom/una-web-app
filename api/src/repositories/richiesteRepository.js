import { pool } from '../config/db.js';

const SELEZIONE_RICHIESTE = `
  SELECT r.richiesta_id, r.data_richiesta,
         DATE_FORMAT(r.data_inizio, '%Y-%m-%d') AS data_inizio,
         DATE_FORMAT(r.data_fine, '%Y-%m-%d') AS data_fine,
         r.categoria_id, c.descrizione AS categoria,
         r.motivazione, r.stato,
         r.utente_id, u.nome, u.cognome,
         r.data_valutazione, r.utente_valutazione_id
    FROM richieste_permesso r
    JOIN categorie_permesso c ON c.categoria_id = r.categoria_id
    JOIN utenti u ON u.utente_id = r.utente_id`;

export async function trovaTutte() {
  const [rows] = await pool.query(
    `${SELEZIONE_RICHIESTE}
     ORDER BY r.data_inizio DESC, r.richiesta_id DESC`
  );
  return rows;
}

export async function trovaPerUtente(utenteId) {
  const [rows] = await pool.query(
    `${SELEZIONE_RICHIESTE}
     WHERE r.utente_id = ?
     ORDER BY r.data_inizio DESC, r.richiesta_id DESC`,
    [utenteId]
  );
  return rows;
}

export async function trovaInAttesa() {
  const [rows] = await pool.query(
    `${SELEZIONE_RICHIESTE}
     WHERE r.stato = 'In attesa'
     ORDER BY r.data_richiesta, r.richiesta_id`
  );
  return rows;
}

export async function trovaPerId(id) {
  const [rows] = await pool.query(
    `${SELEZIONE_RICHIESTE}
     WHERE r.richiesta_id = ?`,
    [id]
  );
  return rows[0];
}

export async function inserisci({ dataInizio, dataFine, categoriaId, motivazione, utenteId }) {
  const [result] = await pool.query(
    `INSERT INTO richieste_permesso (data_inizio, data_fine, categoria_id, motivazione, utente_id)
     VALUES (?, ?, ?, ?, ?)`,
    [dataInizio, dataFine, categoriaId, motivazione, utenteId]
  );
  return result.insertId;
}

export async function aggiornaInAttesa(id, { dataInizio, dataFine, categoriaId, motivazione }) {
  const [result] = await pool.query(
    `UPDATE richieste_permesso
        SET data_inizio = ?, data_fine = ?, categoria_id = ?, motivazione = ?
      WHERE richiesta_id = ? AND stato = 'In attesa'`,
    [dataInizio, dataFine, categoriaId, motivazione, id]
  );
  return result.affectedRows > 0;
}

export async function elimina(id) {
  const [result] = await pool.query(
    'DELETE FROM richieste_permesso WHERE richiesta_id = ?',
    [id]
  );
  return result.affectedRows > 0;
}

export async function eliminaInAttesa(id) {
  const [result] = await pool.query(
    `DELETE FROM richieste_permesso WHERE richiesta_id = ? AND stato = 'In attesa'`,
    [id]
  );
  return result.affectedRows > 0;
}

export async function valutaInAttesa(id, stato, valutatoreId) {
  const [result] = await pool.query(
    `UPDATE richieste_permesso
        SET stato = ?, data_valutazione = NOW(), utente_valutazione_id = ?
      WHERE richiesta_id = ? AND stato = 'In attesa'`,
    [stato, valutatoreId, id]
  );
  return result.affectedRows > 0;
}