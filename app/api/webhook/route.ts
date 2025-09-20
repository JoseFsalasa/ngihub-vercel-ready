import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createOportunidad } from "@/lib/oportunidades"
import { findPageByName, updatePageContent, createNewPage } from "@/lib/bookstack"

const OportunidadSchema = z.object({
  vendedor: z.string().min(1),
  cliente: z.string().min(1),
  oportunidad: z.string().min(1),
  avance: z.string().optional().default(""),
  proximo_paso: z.string().min(1, "El próximo paso es requerido"),
})

export async function POST(req: NextRequest) {
  const headerSecret = req.headers.get("x-webhook-secret")
  const querySecret = new URL(req.url).searchParams.get("secret")
  const expectedSecret = process.env.WEBHOOK_SECRET

  if (!expectedSecret || (headerSecret !== expectedSecret && querySecret !== expectedSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const fields = body.data.fields

    const dataToValidate = {
      vendedor: fields[0]?.value ?? "",
      cliente: fields[1]?.value ?? "",
      oportunidad: fields[2]?.value ?? "",
      avance: fields[3]?.value ?? "",
      proximo_paso: fields[4]?.value ?? "",
    }

    const parsed = OportunidadSchema.safeParse(dataToValidate)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid data format",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      )
    }

    const nuevaOportunidadData = parsed.data

    const datosParaCrear = {
      ...nuevaOportunidadData,
      source: "tally_webhook_bookstack",
    }
    const oportunidadCreada = await createOportunidad(datosParaCrear)

    // BookStack integration logic
    const bookStackPage = await findPageByName(nuevaOportunidadData.cliente)

    if (bookStackPage) {
      const newContent = `
## Avance en: ${nuevaOportunidadData.oportunidad}
**Reportado por:** ${nuevaOportunidadData.vendedor}
**Fecha:** ${new Date().toLocaleDateString("es-ES")}

${nuevaOportunidadData.avance}

**Próximo Paso:** ${nuevaOportunidadData.proximo_paso}
      `
      await updatePageContent(bookStackPage.id, newContent, bookStackPage.markdown)
    } else {
      const bookId = 2 // Make sure this is the correct book ID
      const initialContent = `
# Ficha de Cliente: ${nuevaOportunidadData.cliente}
## Historial Cronológico de Avances
> Esta sección se actualiza automáticamente.
---
## Avance en: ${nuevaOportunidadData.oportunidad}
**Reportado por:** ${nuevaOportunidadData.vendedor}
**Fecha:** ${new Date().toLocaleDateString("es-ES")}

${nuevaOportunidadData.avance}

**Próximo Paso:** ${nuevaOportunidadData.proximo_paso}
      `
      await createNewPage(nuevaOportunidadData.cliente, initialContent, bookId)
    }

    return NextResponse.json(
      {
        success: true,
        id: oportunidadCreada.id,
        bookstackStatus: bookStackPage ? "Updated" : "Created",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
