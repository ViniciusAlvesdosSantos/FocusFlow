import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyD3opO7eKTIFc_2If6cWPyk6uRm8gGJs70",
  authDomain: "focusflow-a66fe.firebaseapp.com",
  projectId: "focusflow-a66fe",
  storageBucket: "focusflow-a66fe.firebasestorage.app",
  messagingSenderId: "662801888736",
  appId: "1:662801888736:web:03ae10c26f898fe1342785",
  measurementId: "G-T1F7RYN2NG"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Inicializa o Firestore com configurações offline
export const db = getFirestore(app);

// Habilita persistência offline
import { enableIndexedDbPersistence } from 'firebase/firestore';

// Tenta habilitar cache offline (ignora erro se já estiver habilitado)
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
    console.warn('⚠️ Múltiplas abas abertas, cache offline desabilitado');
  } else if (err.code === 'unimplemented') {
    console.warn('⚠️ Navegador não suporta cache offline');
  }
});

// Inicializa o Auth (caso queira adicionar autenticação depois)
export const auth = getAuth(app);

// Inicializa o Analytics (apenas no browser)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;
