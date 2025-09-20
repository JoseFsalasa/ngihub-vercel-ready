// Este require carga las variables de nuestro .env.local en el entorno
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env.local') });

// Usaremos 'pg' para hablar con la BD y axios para hablar con BookStack
const { Pool } = require('pg');
const axios = require('axios');
const https = require('https');

// --- CONFIGURACIÓN ---
const BOOKSTACK_URL = process.env.BOOKSTACK_URL;
const BOOKSTACK_TOKEN_ID = process.env.BOOKSTACK_TOKEN_ID;
const BOOKSTACK_TOKEN_SECRET = process.env.BOOKSTACK_TOKEN_SECRET;
const DATABASE_URL = process.env.DATABASE_URL;
// El ID del libro "Agendas y Reportes" (¡tendremos que crearlo!)
const AGENDA_BOOK_ID = 3; // <-- ¡ACCIÓN REQUERIDA!

// --- CONEXIONES ---
const pool = new Pool({ connectionString: DATABASE_URL });

const httpsAgent = new https.Agent({ rejectUnauthorized: false });
const bookstackApi = axios.create({
  baseURL: BOOKSTACK_URL,
  headers: { "Authorization": `Token ${BOOKSTACK_TOKEN_ID}:${BOOKSTACK_TOKEN_SECRET}` },
  httpsAgent: httpsAgent,
});

// --- LÓGICA PRINCIPAL ---
async function generarAgenda() {
  console.log("🚀 Iniciando la generación de la agenda semanal...");

  try {
    // 1. OBTENER TAREAS PENDIENTES DE LA BASE DE DATOS
    console.log("   -> Obteniendo próximos pasos pendientes de la base de datos...");
    const result = await pool.query(`
      SELECT vendedor, cliente, oportunidad, proximo_paso, created_at 
      FROM oportunidades 
      WHERE paso_completado = FALSE AND proximo_paso IS NOT NULL AND proximo_paso != ''
      ORDER BY vendedor, created_at DESC
    `);
    const tareas = result.rows;

    if (tareas.length === 0) {
      console.log("✅ No hay tareas pendientes para generar la agenda. ¡Buen trabajo!");
      return;
    }
    console.log(`   -> ${tareas.length} tareas encontradas.`);

    // 2. AGRUPAR TAREAS POR VENDEDOR
    const tareasPorVendedor = tareas.reduce((acc, tarea) => {
      const vendedor = tarea.vendedor;
      if (!acc[vendedor]) {
        acc[vendedor] = [];
      }
      acc[vendedor].push(tarea);
      return acc;
    }, {});

    // 3. CONSTRUIR EL CONTENIDO DE LA PÁGINA EN MARKDOWN
    console.log("   -> Construyendo el contenido de la página en Markdown...");
    const hoy = new Date();
    let markdownContent = `# 📝 Agenda y Tareas Pendientes - Semana del ${hoy.toLocaleDateString('es-ES')}\n\n`;
    markdownContent += "Este es un resumen automático de los próximos pasos registrados que están pendientes.\n\n---\n\n";

    for (const vendedor in tareasPorVendedor) {
      markdownContent += `## 👤 Tareas para ${vendedor}\n\n`;
      tareasPorVendedor[vendedor].forEach(tarea => {
        markdownContent += `- **Cliente:** ${tarea.cliente}\n`;
        markdownContent += `  - **Oportunidad:** ${tarea.oportunidad}\n`;
        markdownContent += `  - **Próximo Paso:** ${tarea.proximo_paso}\n\n`;
      });
      markdownContent += "\n";
    }

    // 4. CREAR LA PÁGINA EN BOOKSTACK
    const pageName = `Agenda Semanal - ${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
    console.log(`   -> Creando la página "${pageName}" en BookStack...`);
    
    await bookstackApi.post('/api/pages', {
      book_id: AGENDA_BOOK_ID,
      name: pageName,
      markdown: markdownContent,
    });
    
    console.log("✅ ¡Página de agenda creada con éxito en BookStack!");

  } catch (error) {
    console.error("❌ Error durante la generación de la agenda:", error.response ? error.response.data : error.message);
  } finally {
    await pool.end(); // Cerramos la conexión a la base de datos
  }
}

// Ejecutamos la función
generarAgenda();
