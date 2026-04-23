import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

// Este arquivo exporta o objeto de configuração do Firebase para o projeto.
// Essas chaves são públicas e seguras para serem expostas no lado do cliente,
// pois a segurança é garantida pelas Regras de Segurança do Firestore e do Storage.

export const firebaseConfig = {
  apiKey: "AIzaSyCR0BbxiWtDczpkrm9GJ8uYMpF2qvPcr6g",
  authDomain: "nexoflow-pro.firebaseapp.com",
  projectId: "nexoflow-pro",
  storageBucket: "nexoflow-pro.firebasestorage.app",
  messagingSenderId: "864786240099",
  appId: "1:864786240099:web:f3a4a26da243cb91ee1e56"
};

// Inicializa o Firebase apenas se não houver um app já inicializado
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
