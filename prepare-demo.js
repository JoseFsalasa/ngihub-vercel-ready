const fs = require('fs');
const path = require('path');

// Ruta a nuestro archivo de datos
const dataPath = path.join(__dirname, 'data', 'oportunidades.json');

// --- DATOS DE EJEMPLO PARA LA DEMO ---

// 1. Datos para poblar el WebHub y que no esté vacío
const initialOportunidades = [
  {
    id: "demo-001",
    vendedor: "Carlos Redondo",
    cliente: "Acme Corp",
    oportunidad: "Renovación Servidores 2025",
    avance: "Presupuesto enviado. A la espera de aprobación de finanzas.",
    source: "manual_setup",
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo-002",
    vendedor: "Luis Lopez",
    cliente: "Tech Industries",
    oportunidad: "Soporte Premium Anual",
    avance: "Contrato firmado. Pasa a operaciones para la implementación.",
    source: "manual_setup",
    createdAt: new Date().toISOString(),
  },
];

// 2. Datos para la prueba en vivo desde Tally (creación de cliente nuevo)
const tallyTestData = {
  vendedor: "Ana Fuentes",
  cliente: "Innovate Solutions", // ¡Este cliente NO debe existir en BookStack!
  oportunidad: "Consultoría de Seguridad Cloud",
  avance: "Primera reunión muy positiva. El CTO necesita una propuesta técnica para la próxima semana. Próximo paso: Agendar reunión con preventa."
};

// --- LÓGICA DEL SCRIPT ---

function prepareDemo() {
  console.log("🚀 Iniciando preparación del entorno para la demo...");

  // 1. Limpiamos y poblamos el archivo oportunidades.json
  try {
    fs.writeFileSync(dataPath, JSON.stringify(initialOportunidades, null, 2), 'utf-8');
    console.log("✅ 1/2: Archivo 'oportunidades.json' limpiado y poblado con datos de ejemplo.");
  } catch (error) {
    console.error("❌ Error al escribir en 'oportunidades.json':", error);
    return;
  }

  // 2. Mostramos los datos para la prueba de Tally
  console.log("\n📋 2/2: ¡Listo para la prueba en Tally! Usa EXACTAMENTE estos datos:");
  console.log("--------------------------------------------------------------------");
  console.log(`   Vendedor: ${tallyTestData.vendedor}`);
  console.log(`   Cliente: ${tallyTestData.cliente}`);
  console.log(`   Oportunidad: ${tallyTestData.oportunidad}`);
  console.log(`   Avance: ${tallyTestData.avance}`);
  console.log("--------------------------------------------------------------------");
  console.log("\n✨ ¡Entorno listo para grabar el prototipo! ✨");
}

// Ejecutamos la función
prepareDemo();
