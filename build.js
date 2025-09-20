const { config } = require('dotenv');
const { execSync } = require('child_process');

console.log('INFO: Cargando variables de entorno desde .env.production...');

// Cargamos las variables del archivo .env.production
config({ path: '.env.production' });

console.log('INFO: Variables cargadas. Iniciando el build de Next.js...');

try {
  // Ejecutamos el comando de build de Next.js
  execSync('next build --turbopack', { stdio: 'inherit' });
  console.log('✅ Build completado con éxito.');
} catch (error) {
  console.error('❌ Error durante el build de Next.js.');
  process.exit(1); // Salimos con un código de error
}
