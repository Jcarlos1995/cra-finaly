# CRACare — Sistema Casa de Reposo

Sistema de gestión para una casa de reposo: API (Node.js + Prisma), frontend (React) y base de datos (PostgreSQL, compatible con AWS RDS). Proyecto unificado en una sola carpeta.

## Estructura del proyecto

```
CracareIT/
├── package.json       # Scripts unificados (dev, build, start, db:*)
├── server/            # API REST (Express, Prisma, JWT)
├── client/            # Aplicación React (Vite)
├── docs/              # Documentación (p. ej. AWS)
└── README.md
```

## Roles del sistema

| Rol | Descripción |
|-----|-------------|
| Administrador | Logística de la empresa; gestiona usuarios |
| Médico | Médico |
| RAS | Jefa de Enfermería |
| Enfermera | Enfermera (puede asignarse a una RAS) |
| RAA | Jefa de OSS |
| OSS | Operador Socio Sanitario (puede asignarse a una RAA) |
| Fisioterapeuta | Fisioterapeuta |
| Recepcionista | Recepción |

## Base de datos (local o AWS)

- **Local**: PostgreSQL en tu máquina. Crea una base de datos `cracare` y configura `DATABASE_URL` en `server/.env`.
- **AWS**: Guía paso a paso en [docs/AWS-BASE-DATOS.md](docs/AWS-BASE-DATOS.md) para crear la base en Amazon RDS (PostgreSQL) y conectar el servidor.

## Puesta en marcha

### Desde la raíz del proyecto (un solo `npm install` y un solo `npm run dev`)

```bash
# 1. Instalar dependencias (todo en la raíz)
npm install

# 2. Configurar entorno del servidor
cp server/.env.example server/.env
# Edita server/.env y configura DATABASE_URL (local o AWS)

# 3. Migraciones y seed
npm run db:migrate
npm run db:seed

# 4. Arrancar API y frontend a la vez
npm run dev
```

- **API** en `http://localhost:4000`
- **App** en `http://localhost:5173` (proxy al backend)
- Usuario por defecto: **admin@cracare.com** / **admin123**

### Scripts disponibles (desde la raíz)

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Arranca API y frontend en paralelo |
| `npm run dev:server` | Solo API (puerto 4000) |
| `npm run dev:client` | Solo frontend (puerto 5173) |
| `npm run build` | Build del frontend → `client/dist` |
| `npm run start` | Servidor en modo producción (sirve API + frontend) |
| `npm run db:migrate` | Prisma migrate dev (server) |
| `npm run db:migrate:deploy` | Prisma migrate deploy (producción) |
| `npm run db:seed` | Seed de la base de datos |
| `npm run db:studio` | Abre Prisma Studio |

### Producción

1. Configura `server/.env`: `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, `FRONTEND_URL` (URL pública si aplica).
2. Migraciones: `npm run db:migrate:deploy`
3. Build del frontend: `npm run build`
4. Arrancar: `npm run start`.

El servidor sirve la API en `/api` y los estáticos del frontend desde `client/dist` (una sola URL).

## Despliegue en Firebase — Dos proyectos

- **Backend (API)**: proyecto `craback-d984e` → Cloud Functions (plan Blaze).
- **Frontend**: proyecto `craland` → Hosting (plan Spark).

En la consola de Firebase, para el frontend solo necesitas tener el proyecto **craland** creado (sin activar Blaze). Guía y variables en **[docs/FIREBASE.md](docs/FIREBASE.md)**. Luego: `npm run deploy`.

---

## Resumen de tecnologías

- **Server**: Node.js, Express, Prisma, PostgreSQL, JWT, bcrypt.
- **Client**: React 18, Vite, React Router.
- **Base de datos**: PostgreSQL (local o Amazon RDS).
- **Deploy**: Firebase Hosting + Cloud Functions (proyecto CRAback).