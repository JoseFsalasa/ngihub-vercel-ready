import { type NextRequest, NextResponse } from "next/server"
import { deleteOportunidad, getOportunidadById, updateOportunidad } from "@/lib/oportunidades"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const { id } = resolvedParams

    const oportunidad = await getOportunidadById(id)

    if (!oportunidad) {
      return NextResponse.json({ error: "Oportunidad no encontrada" }, { status: 404 })
    }

    return NextResponse.json(oportunidad)
  } catch (error) {
    console.error("Error getting oportunidad:", error)
    return NextResponse.json({ error: "Error al obtener oportunidad" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const { id } = resolvedParams
    const body = await request.json()

    const updated = await updateOportunidad(id, body)

    if (!updated) {
      return NextResponse.json({ error: "Oportunidad no encontrada" }, { status: 404 })
    }

    return NextResponse.json(updated)
  } catch (error) {
    console.error("Error updating oportunidad:", error)
    return NextResponse.json({ error: "Error al actualizar oportunidad" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const { id } = resolvedParams

    await deleteOportunidad(id)

    return NextResponse.json({ success: true, id })
  } catch (error) {
    console.error("Error deleting oportunidad:", error)
    return NextResponse.json({ success: false, error: "Error al eliminar la oportunidad" }, { status: 500 })
  }
}
