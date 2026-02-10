/**
 * Comprueba que la base de datos responde y devuelve datos.
 * Uso (desde la raíz del proyecto): node server/scripts/check-db.js
 */
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
  console.log('Conectando a la base de datos...');
  const user = await prisma.user.findUnique({
    where: { email: 'admin@cracare.com' },
    select: { id: true, email: true, nombre: true, rol: true, activo: true },
  });
  if (user) {
    console.log('OK – La base de datos devuelve datos.');
    console.log('Usuario admin:', user);
  } else {
    console.log('No se encontró usuario admin@cracare.com. ¿Ejecutaste npm run db:seed?');
  }
  const totalUsers = await prisma.user.count();
  console.log('Total usuarios en BD:', totalUsers);
}

main()
  .catch((e) => {
    console.error('Error:', e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
