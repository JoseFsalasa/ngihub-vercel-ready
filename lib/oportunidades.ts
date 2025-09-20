import { sql } from "./db"
import { randomUUID } from "crypto"

export type Oportunidad = {
  id: string
  vendedor: string
  cliente: string
  oportunidad: string
  avance: string
  proximo_paso?: string
  paso_completado: boolean
  created_at: string
  updated_at?: string
  source?: string
}

export async function getAllOportunidades(): Promise<Oportunidad[]> {
  const result = await sql`
    SELECT * FROM oportunidades 
    ORDER BY created_at DESC
  `
  return result as Oportunidad[]
}

export async function getOportunidadById(id: string): Promise<Oportunidad | null> {
  const result = await sql`
    SELECT * FROM oportunidades 
    WHERE id = ${id}
  `
  return (result[0] as Oportunidad) || null
}

export async function createOportunidad(data: Partial<Oportunidad>): Promise<Oportunidad> {
  const newId = data.id || randomUUID()

  const result = await sql`
    INSERT INTO oportunidades (
      id, vendedor, cliente, oportunidad, avance, proximo_paso, source, created_at
    ) VALUES (
      ${newId},
      ${data.vendedor || ""},
      ${data.cliente || ""},
      ${data.oportunidad || ""},
      ${data.avance || ""},
      ${data.proximo_paso || null},
      ${data.source || "api"},
      NOW()
    )
    RETURNING *
  `

  return result[0] as Oportunidad
}

export async function updateOportunidad(id: string, data: Partial<Oportunidad>): Promise<Oportunidad | null> {
  const result = await sql`
    UPDATE oportunidades 
    SET 
      vendedor = COALESCE(${data.vendedor}, vendedor),
      cliente = COALESCE(${data.cliente}, cliente),
      oportunidad = COALESCE(${data.oportunidad}, oportunidad),
      avance = COALESCE(${data.avance}, avance),
      proximo_paso = COALESCE(${data.proximo_paso}, proximo_paso),
      paso_completado = COALESCE(${data.paso_completado}, paso_completado),
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `

  return (result[0] as Oportunidad) || null
}

export async function deleteOportunidad(id: string): Promise<boolean> {
  await sql`DELETE FROM oportunidades WHERE id = ${id}`
  return true
}
