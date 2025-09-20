import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required")
}

export const sql = neon(process.env.DATABASE_URL)

export const query = async (text: string, params?: any[]) => {
  const result = params ? await sql(text, params) : await sql(text)
  return { rows: result }
}
