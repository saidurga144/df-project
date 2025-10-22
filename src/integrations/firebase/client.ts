// Firebase client wrapper
import { initializeApp, getApps } from 'firebase/app';
import { getAnalytics, isSupported as analyticsIsSupported } from 'firebase/analytics';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Read Firebase config from Vite environment variables (VITE_FIREBASE_*)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string,
};

// Only initialize Firebase if a client API key is provided. This avoids
// runtime errors in environments where env vars aren't set (e.g., dev without .env).
const hasFirebaseConfig = Boolean(import.meta.env.VITE_FIREBASE_API_KEY);
let app: any | undefined = undefined;

try {
  if (hasFirebaseConfig) {
    const apps = getApps();
    app = apps && apps.length > 0 ? apps[0] : initializeApp(firebaseConfig);
  } else {
    console.warn('Firebase configuration not found. Some features may not work.');
    app = undefined;
  }
} catch (error) {
  console.error('Firebase initialization failed:', error);
  app = undefined;
}

// Expose initialized services (guarded for SSR / non-browser environments)
export const firebaseApp = app;
export const auth = app ? getAuth(app) : undefined;
export const db = app ? getFirestore(app) : undefined;
export const storage = app ? getStorage(app) : undefined;

// Analytics is optional and browser-only
export async function getFirebaseAnalytics() {
  if (!app) return undefined;
  if (!(await analyticsIsSupported())) return undefined;
  try {
    return getAnalytics(app);
  } catch (e) {
    return undefined;
  }
}
