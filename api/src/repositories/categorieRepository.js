import { pool } from '../config/db.js';

export async function trovaTutte() {
  const [rows] = await pool.query(
    'SELECT categoria_id, descrizione FROM categorie_permesso ORDER BY descrizione'
  );
  return rows;
}

export async function esiste(id) {
  const [rows] = await pool.query(
    'SELECT 1 FROM categorie_permesso WHERE categoria_id = ?',
    [id]
  );
  return rows.length > 0;
}