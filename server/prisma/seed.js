import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
  const adminExists = await prisma.user.findUnique({
    where: { email: 'admin@cracare.com' },
  });

  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: {
        email: 'admin@cracare.com',
        password: hashedPassword,
        nombre: 'Administrador',
        apellidos: 'CRACare',
        rol: 'ADMINISTRADOR',
        departamento: 'Dirección',
      },
    });
    console.log('Usuario administrador creado: admin@cracare.com / admin123');
  } else {
    console.log('Usuario administrador ya existe');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
