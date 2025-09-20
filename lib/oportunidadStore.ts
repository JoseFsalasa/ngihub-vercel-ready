import { query } from './db';
import { randomUUID } from 'crypto';

// El 'molde' de datos, ahora consistente con la base de datos (snake_case)
export type Oportunidad = {
  id: string;
  vendedor: string;
  cliente: string;
  oportunidad: string;
  avance: string;
  proximo_paso?: string;
  paso_completado: boolean;
  created_at: string; // Corregido
  updated_at?: string; // Corregido
  source?: string;
};

// --- NUEVAS FUNCIONES CRUD COMPLETAS ---

/**
 * Obtiene todas las oportunidades de la base de datos.
 */
export async function getAllOportunidades(): Promise<Oportunidad[]> {
  const sqlQuery = 'SELECT * FROM oportunidades ORDER BY created_at DESC';
  const { rows } = await query(sqlQuery);
  return rows;
}

/**
 * Obtiene una única oportunidad por su ID.
 */
export async function getOportunidadById(id: string): Promise<Oportunidad | null> {
  const sqlQuery = 'SELECT * FROM oportunidades WHERE id = $1';
  const { rows } = await query(sqlQuery, [id]);
  return rows[0] || null;
}

/**
 * Crea una nueva oportunidad en la base de datos.
 */
export async function createOportunidad(data: Partial<Oportunidad>): Promise<Oportunidad> {
  const newId = data.id || randomUUID(); // Usa el ID si viene, si no, genera uno nuevo
  const sqlQuery = `
    INSERT INTO oportunidades (id, vendedor, cliente, oportunidad, avance, proximo_paso, source, created_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
    RETURNING *;
  `;
  const params = [
    newId,
    data.vendedor || '',
    data.cliente || '',
    data.oportunidad || '',
    data.avance || '',
    data.proximo_paso || null,
    data.source || 'api',
  ];
  const { rows } = await query(sqlQuery, params);
  return rows[0];
}

/**
 * Actualiza una oportunidad existente de forma dinámica.
 */
export async function updateOportunidad(id: string, data: Partial<Oportunidad>): Promise<Oportunidad | null> {
  const fields = Object.keys(data).filter(key => key !== 'id' && key !== 'created_at'); // Filtramos campos no editables
  const values = fields.map(key => data[key as keyof typeof data]);

  if (fields.length === 0) {
    // Si no hay nada que actualizar, devolvemos la oportunidad actual
    return getOportunidadById(id);
  }

  const setClause = fields.map((field, i) => `"${field}" = $${i + 1}`).join(", ");
  
  const sqlQuery = `
    UPDATE oportunidades
    SET ${setClause}, updated_at = NOW()
    WHERE id = $${fields.length + 1}
    RETURNING *;
  `;

  const { rows } = await query(sqlQuery, [...values, id]);
  return rows[0] || null;
}

/**
 * Elimina una oportunidad de la base de datos.
 */
export async function deleteOportunidad(id: string): Promise<boolean> {
  const sqlQuery = 'DELETE FROM oportunidades WHERE id = $1';
  await query(sqlQuery, [id]);
  return true;
}
