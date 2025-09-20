"use client"

import { useEffect, useState, type FormEvent } from "react"
import type { Oportunidad } from "@/lib/oportunidades"

const initialState = {
  vendedor: "",
  cliente: "",
  oportunidad: "",
  avance: "",
}

export default function Home() {
  const [oportunidades, setOportunidades] = useState<Oportunidad[]>([])
  const [formData, setFormData] = useState(initialState)
  const [isLoading, setIsLoading] = useState(true)

  async function refreshOportunidades() {
    setIsLoading(true)
    try {
      const res = await fetch("/api/oportunidades")
      if (res.ok) {
        setOportunidades(await res.json())
      }
    } catch (error) {
      console.error("Error fetching oportunidades:", error)
    }
    setIsLoading(false)
  }

  useEffect(() => {
    refreshOportunidades()
  }, [])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    try {
      const res = await fetch("/api/oportunidades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setFormData(initialState)
        await refreshOportunidades()
      } else {
        alert("Error al crear la oportunidad. Revisa los campos.")
      }
    } catch (error) {
      console.error("Error creating oportunidad:", error)
      alert("Error de conexión. Intenta de nuevo.")
    }
  }

  async function handleDelete(id: string) {
    if (confirm("¿Estás seguro de que quieres eliminar esta oportunidad?")) {
      try {
        await fetch(`/api/oportunidades/${id}`, { method: "DELETE" })
        await refreshOportunidades()
      } catch (error) {
        console.error("Error deleting oportunidad:", error)
        alert("Error al eliminar. Intenta de nuevo.")
      }
    }
  }

  return (
    <main className="container mx-auto p-4 md:p-8 space-y-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-800">NGI Hub - Oportunidades</h1>

      {/* Formulario de Creación */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Añadir Nueva Oportunidad</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Vendedor"
            value={formData.vendedor}
            onChange={(e) => setFormData({ ...formData, vendedor: e.target.value })}
            required
          />
          <input
            className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Cliente"
            value={formData.cliente}
            onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
            required
          />
          <input
            className="border p-2 rounded w-full md:col-span-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Nombre de la Oportunidad"
            value={formData.oportunidad}
            onChange={(e) => setFormData({ ...formData, oportunidad: e.target.value })}
            required
          />
          <textarea
            className="border p-2 rounded w-full md:col-span-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Último avance..."
            rows={3}
            value={formData.avance}
            onChange={(e) => setFormData({ ...formData, avance: e.target.value })}
          />
          <button
            type="submit"
            className="bg-blue-600 text-white font-bold py-2 px-4 rounded hover:bg-blue-700 transition-colors md:col-span-2"
          >
            Añadir Oportunidad
          </button>
        </form>
      </div>

      {/* Tabla de Oportunidades */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Listado de Oportunidades</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Vendedor</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Oportunidad</th>
                <th className="p-3">Último Avance</th>
                <th className="p-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="text-center p-4">
                    Cargando...
                  </td>
                </tr>
              ) : oportunidades.length > 0 ? (
                oportunidades.map((op) => (
                  <tr key={op.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{op.vendedor}</td>
                    <td className="p-3">{op.cliente}</td>
                    <td className="p-3 font-medium">{op.oportunidad}</td>
                    <td className="p-3 text-gray-600 truncate max-w-xs">{op.avance}</td>
                    <td className="p-3 text-right">
                      <button onClick={() => handleDelete(op.id)} className="text-red-500 hover:underline">
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center p-4 text-gray-500">
                    No hay oportunidades registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}
