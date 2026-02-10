/**
 * Punto de entrada para Firebase Cloud Functions.
 * La app Express se carga en la primera petición.
 */
import { onRequest } from 'firebase-functions/v2/https';

process.env.NODE_ENV = 'production';

let appCache = null;
let loadError = null;

async function getApp() {
  if (appCache) return appCache;
  if (loadError) return null;
  try {
    const m = await import('./server/src/app.js');
    appCache = m.default;
    return appCache;
  } catch (e) {
    console.error('Error loading app:', e);
    loadError = e;
    return null;
  }
}

export const api = onRequest(
  {
    cors: true,
    timeoutSeconds: 60,
    memory: '512MiB',
  },
  async (req, res) => {
    const app = await getApp();
    if (!app) {
      return res.status(500).json({
        error: 'App failed to load',
        message: loadError?.message,
        stack: loadError?.stack,
      });
    }
    return app(req, res);
  }
);
