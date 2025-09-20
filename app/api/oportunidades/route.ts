import { type NextRequest, NextResponse } from "next/server"
import { getAllOportunidades, createOportunidad } from "@/lib/oportunidadStore"

export async function GET() {
  try {
    const oportunidades = await getAllOportunidades()
    return NextResponse.json(oportunidades)
  } catch (error) {
    console.error("Error getting oportunidades:", error)
    return NextResponse.json({ error: "Error al obtener oportunidades" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const nueva = await createOportunidad(body)
    return NextResponse.json(nueva, { status: 201 })
  } catch (error) {
    console.error("Error creating oportunidad:", error)
    return NextResponse.json({ error: "Error al crear oportunidad" }, { status: 500 })
  }
}
