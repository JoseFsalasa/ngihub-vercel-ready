import { getAllOportunidades, Oportunidad } from "@/lib/oportunidadStore";
import Link from 'next/link';

// --- Componentes Visuales ---
const KpiCard = ({ title, value, description }: { title: string; value: string | number; description: string }) => (
  <div className="bg-white p-6 rounded-lg shadow-md">
    <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
    <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
    <p className="text-gray-400 text-xs mt-1">{description}</p>
  </div>
);

const ActivityFeedItem = ({ oportunidad }: { oportunidad: Oportunidad }) => (
  <li className="border-b py-3 last:border-b-0">
    <p className="text-sm text-gray-700">
      <span className="font-semibold">{oportunidad.vendedor}</span> ha reportado un avance para <span className="font-semibold">{oportunidad.cliente}</span>.
    </p>
    <p className="text-xs text-gray-500 mt-1">
      {/* CORREGIDO: Usamos created_at */}
      {new Date(oportunidad.created_at).toLocaleString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
    </p>
  </li>
);

// --- La Página Principal del Dashboard ---
export default async function DashboardPage() {
  const oportunidades = await getAllOportunidades();

  // Calculamos los KPIs
  const totalOportunidades = oportunidades.length;
  
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  
  const oportunidadesHoy = oportunidades.filter(op => {
    const opDate = new Date(op.created_at); // CORREGIDO: Usamos created_at
    opDate.setHours(0, 0, 0, 0);
    return opDate.getTime() === hoy.getTime();
  }).length;

  const uniqueClientes = new Set(oportunidades.map(op => op.cliente)).size;

  // Obtenemos los últimos 5 avances para el feed
  const ultimosAvances = oportunidades
    // CORREGIDO: Usamos created_at
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <main className="container mx-auto p-4 md:p-8 space-y-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard de Actividad</h1>
        <Link href="/" className="text-blue-600 hover:underline">
          ← Volver al listado completo
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KpiCard 
          title="Total de Avances Registrados" 
          value={totalOportunidades} 
          description="Desde el inicio." 
        />
        <KpiCard 
          title="Avances Registrados Hoy" 
          value={oportunidadesHoy} 
          description={`En ${new Date().toLocaleDateString('es-ES', { weekday: 'long' })}`} 
        />
        <KpiCard 
          title="Clientes Únicos con Actividad" 
          value={uniqueClientes} 
          description="Clientes con al menos un avance." 
        />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Actividad Reciente</h2>
        <ul>
          {ultimosAvances.length > 0 ? (
            ultimosAvances.map(op => <ActivityFeedItem key={op.id} oportunidad={op} />)
          ) : (
            <p className="text-sm text-gray-500">No hay actividad reciente para mostrar.</p>
          )}
        </ul>
      </div>
    </main>
  );
}
