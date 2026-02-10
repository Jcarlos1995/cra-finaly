# Subir el backend (API) a AWS

Sí, puedes tener el **backend en AWS** y el **frontend en Firebase** (craland). La API en AWS se conecta a tu PostgreSQL en RDS (o al que ya uses) y el frontend en https://craland.web.app llama a la URL de la API en AWS.

---

## Opciones en AWS

| Opción | Dificultad | Idea |
|--------|------------|------|
| **Elastic Beanstalk** | Baja | Subes el código (zip o Git), AWS gestiona Node, escalado y balanceador. Recomendada para empezar. |
| **EC2** | Media | Una máquina virtual; instalas Node, subes la app y la ejecutas (p. ej. con `pm2`). |
| **App Runner** | Baja | Contenedor; conectas repositorio o imagen y AWS lo ejecuta. |
| **Lambda + API Gateway** | Alta | Hay que adaptar Express a funciones; más trabajo. |

La opción más directa es **Elastic Beanstalk** (Node.js).

---

## Backend en Elastic Beanstalk (pasos resumidos)

### 1. Preparar el proyecto

- La raíz del repo ya tiene un `package.json` con script `"start": "cross-env NODE_ENV=production node server/src/index.js"`.
- Elastic Beanstalk usará ese `start` y la variable `PORT` que te asigne (no hace falta cambiarla en el código).

### 2. Crear la aplicación en Elastic Beanstalk

1. Consola AWS → **Elastic Beanstalk** → **Create application**.
2. **Application name**: p. ej. `cracare-api`.
3. **Platform**: Node.js (elige la versión que uses, p. ej. 20).
4. **Application code**: subir el código (por ejemplo un zip del proyecto, **sin** `node_modules` ni `client/dist` para que pese poco).

Para generar un zip sin lo innecesario (desde la raíz del proyecto):

```bash
# En Windows (PowerShell), por ejemplo:
Compress-Archive -Path server, package.json, package-lock.json, nodemon.json -DestinationPath cracare-api.zip
```

Incluye al menos: `server/`, `package.json`, `package-lock.json`. Si en la raíz tienes un `package.json` que ya tiene el script `start` y las dependencias del servidor, usa ese y añade la carpeta `server/` al zip. Si prefieres, puedes subir todo el repo y EB ejecutará `npm install` y `npm start`.

### 3. Variables de entorno en Elastic Beanstalk

En la consola de EB: **Configuration** → **Software** → **Environment properties**. Añade:

| Nombre | Valor |
|--------|--------|
| `NODE_ENV` | production |
| `DATABASE_URL` | postgresql://USER:PASSWORD@TU_RDS:5432/DB?schema=public (si usas RDS con SSL, añade `&sslmode=require`) |
| `JWT_SECRET` | tu-secreto-jwt |
| `FRONTEND_URL` | https://craland.web.app |
| `UPLOADS_DIR` | /tmp/cracare-uploads (o la ruta que quieras en la instancia) |

Así la API acepta peticiones desde el frontend (CORS) y se conecta a tu base en AWS (RDS).

### 4. Puerto

Elastic Beanstalk asigna `PORT` (suele ser 8080). Tu app ya usa `process.env.PORT || 4000`, así que no hace falta cambiar código.

### 5. Migraciones y seed

Ejecuta migraciones y seed **en local** (o desde una máquina que tenga acceso a la misma base):

```bash
# Con el mismo DATABASE_URL que en EB
npm run db:migrate:deploy
npm run db:seed
```

No es necesario ejecutarlas dentro de EB.

---

## Enlazar el frontend (craland) con la API en AWS

Cuando la API esté desplegada en AWS, tendrás una URL tipo:

- `https://cracare-api.eu-north-1.elasticbeanstalk.com`  
o  
- `https://tu-dominio.com` si configuras un dominio en EB.

Entonces:

1. Crea o edita **`client/.env.production`** y pon la **URL base de la API** (sin `/api` al final):

   ```env
   VITE_API_URL=https://cracare-api.eu-north-1.elasticbeanstalk.com
   ```

2. Vuelve a construir y desplegar el frontend:

   ```bash
   npm run build
   npm run deploy:hosting
   ```

Así el frontend en https://craland.web.app usará la API desplegada en AWS.

---

## Resumen

- **Sí**, puedes subir el backend a AWS (Elastic Beanstalk, EC2, App Runner, etc.).
- Opción más sencilla: **Elastic Beanstalk** (Node.js), subir código, configurar `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL` y `NODE_ENV`.
- La base de datos puede seguir siendo la que ya tienes en **RDS** (ver `docs/AWS-BASE-DATOS.md`).
- Después de tener la URL de la API en AWS, actualizas `client/.env.production` con `VITE_API_URL` y vuelves a hacer build y deploy del frontend en Firebase.

Si quieres, en el siguiente paso podemos concretar los pasos exactos en la consola de Elastic Beanstalk (pantallas y opciones) o preparar un script para generar el zip de despliegue.
