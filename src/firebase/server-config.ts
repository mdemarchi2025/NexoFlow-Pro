// src/firebase/server-config.ts
import 'server-only';

import {
  getApps,
  getApp,
  initializeApp,
  applicationDefault,
} from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

// Aqui usamos as credenciais padrão do ambiente (Application Default Credentials),
// que no App Hosting / Cloud Run usam a service account do serviço.
// Não dependemos mais de FIREBASE_PRIVATE_KEY para inicializar o Admin.
const app =
  getApps().length === 0
    ? initializeApp({
        credential: applicationDefault(),
        // Se quiser forçar um bucket específico:
        // storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      })
    : getApp();

// Exports centralizados para uso no servidor
export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
export const adminStorage = getStorage(app);