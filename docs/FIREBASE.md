# Desplegar CRACare en Firebase — Dos proyectos

| Proyecto        | Uso                    | Plan   | URL |
|-----------------|------------------------|--------|-----|
| **craback-d984e** | Backend (Cloud Functions) | Blaze  | https://us-central1-craback-d984e.cloudfunctions.net |
| **craland**       | Frontend (Hosting)        | Spark  | https://craland.web.app (o el que muestre la consola) |

El frontend (craland) llama a la API (craback-d984e) mediante `VITE_API_URL`. La API permite CORS desde la URL del frontend (`FRONTEND_URL`).

---

## Qué hacer en la consola de Firebase para el FRONTEND (craland)

Para que el deploy del frontend funcione, en la consola de Firebase solo necesitas:

### 1. Tener el proyecto **craland** creado

- Entra en [Firebase Console](https://console.firebase.google.com/).
- Si **craland** no existe: **“Añadir proyecto”** → nombre “Craland” (o el que quieras) → si Firebase te deja elegir ID, usa **craland** (o anota el ID que te asigne, p. ej. `craland-xxxxx`).
- Si el ID del proyecto **no** es exactamente `craland`, dímelo y ajustamos `.firebaserc` y la URL (será `https://TU_ID.web.app`).

### 2. No hace falta activar Blaze en craland

- Hosting está en el plan **Spark (gratis)**.
- No tienes que activar facturación ni Blaze en el proyecto **craland**.

### 3. Opcional: dominio o ajustes de Hosting

- En **craland** → **Hosting**: no hace falta configurar nada más para el primer deploy.
- Si más adelante quieres un dominio propio, lo añades desde **Hosting** en ese proyecto.

### Resumen para el frontend (craland)

1. Proyecto **craland** creado en la consola.  
2. ID del proyecto anotado (si no es `craland`, lo ponemos en `.firebaserc` y en `FRONTEND_URL`).  
3. Nada más en la consola para que el deploy sea correcto.

El deploy en sí se hace desde tu máquina con:

```bash
npm run deploy:hosting
```

(o `npm run deploy` para API + build + frontend).

---

## Backend (craback-d984e)

- En el proyecto **craback-d984e** sí necesitas plan **Blaze** (para Cloud Functions).
- [Uso y facturación de craback-d984e](https://console.firebase.google.com/project/craback-d984e/usage/details) → actualizar a Blaze.

### Permitir que el frontend llame a la API (evitar 403 / CORS)

Cloud Run, por defecto, puede exigir autenticación. Si al hacer login desde **craland.web.app** ves "Failed to fetch" o error de CORS, suele ser porque la petición recibe **403 Forbidden** antes de llegar a nuestra app.

**Haz una de estas dos cosas:**

1. **Desde Google Cloud Console (recomendado)**  
   - Entra en [Cloud Run](https://console.cloud.google.com/run?project=craback-d984e).  
   - Abre el servicio **api**.  
   - Pestaña **"Permisos"** → **"Agregar principal"**.  
   - Principal: `allUsers`. Rol: **"Invocador de Cloud Run"**. Guardar.  
   Así cualquier usuario (incluido el frontend en el navegador) puede llamar a la API.

2. **Desde la terminal (si tienes Google Cloud SDK)**  
   ```bash
   gcloud run services add-iam-policy-binding api --region=us-central1 --member="allUsers" --role="roles/run.invoker" --project=craback-d984e
   ```

Después de esto, el login desde https://craland.web.app debería funcionar (la API sigue protegida por tu lógica de login/JWT).

---

## Variables de entorno

### API (proyecto craback-d984e) — obligatorio para que la función arranque

Crea **`functions/.env`** (copia desde `functions/.env.example` y rellena). La Firebase CLI lo lee al hacer deploy e inyecta las variables en la función; el archivo no se sube.

Sin este archivo, la función falla al arrancar (no tiene DATABASE_URL, etc.).

En **`functions/.env`**:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DB?schema=public
JWT_SECRET=tu-jwt-secreto-muy-largo
FRONTEND_URL=https://craland.web.app
UPLOADS_DIR=/tmp/cracare-uploads
```

- **FRONTEND_URL**: URL del frontend. Si tu proyecto craland tiene otro ID (p. ej. `craland-abc123`), usa `https://craland-abc123.web.app`.

### Frontend (build)

En **`client/.env.production`** (copia desde `client/.env.production.example`):

```env
VITE_API_URL=https://us-central1-craback-d984e.cloudfunctions.net
```

---

## Desplegar

Desde la **raíz del proyecto**:

```bash
# Todo: API → build → Hosting (craland)
npm run deploy
```

O por partes:

```bash
npm run deploy:api      # Solo API (craback-d984e)
npm run build           # Build del frontend (usa client/.env.production)
npm run deploy:hosting  # Solo frontend (craland)
```

Tras el deploy:

- **App**: https://craland.web.app (o la URL que muestre la consola de craland)
- **API**: https://us-central1-craback-d984e.cloudfunctions.net

---

## Si el ID del proyecto frontend no es "craland"

Si al crear el proyecto Firebase te asignó otro ID (p. ej. `craland-abc123`):

1. En **`.firebaserc`** cambia `"hosting": "craland"` por `"hosting": "craland-abc123"`.
2. En **`functions/.env`** pon `FRONTEND_URL=https://craland-abc123.web.app`.
3. La URL de la app será `https://craland-abc123.web.app`.
