import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import fs from 'fs';

const __dirnameConfig = path.dirname(fileURLToPath(import.meta.url));
// server/.env (local) o functions/.env (Firebase)
const serverEnv = path.join(__dirnameConfig, '../../.env');
const functionsEnv = path.join(__dirnameConfig, '../../../.env');
if (fs.existsSync(functionsEnv)) {
  dotenv.config({ path: functionsEnv });
} else {
  dotenv.config({ path: serverEnv });
}

const __dirname = __dirnameConfig;

export const config = {
  port: process.env.PORT || 4000,
  jwt: {
    secret: process.env.JWT_SECRET || 'secret-dev',
    expiresIn: process.env.JWT_EXPIRES || '7d',
  },
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  /** Base dir for uploads; en Firebase usar /tmp (sistema de archivos efímero). */
  uploadsDir: process.env.UPLOADS_DIR
    || (process.env.GCLOUD_PROJECT ? '/tmp/cracare-uploads' : path.join(__dirname, '../../uploads')),
};
