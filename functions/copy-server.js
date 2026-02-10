/**
 * Copia server/ a functions/server para el deploy en Firebase.
 * Excluye node_modules, .env y archivos innecesarios.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(__dirname, '../server');
const dest = path.join(__dirname, 'server');

if (!fs.existsSync(src)) {
  console.log('server/ no encontrado (deploy en la nube); se usa la copia ya incluida.');
  process.exit(0);
}

function filter(name) {
  const rel = path.relative(src, name);
  if (rel.startsWith('node_modules')) return false;
  if (rel.endsWith('.env') || rel.includes('.env.')) return false;
  if (rel.includes('.git')) return false;
  return true;
}

if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true });
fs.cpSync(src, dest, { recursive: true, filter });
console.log('server/ copiado a functions/server');
process.exit(0);
