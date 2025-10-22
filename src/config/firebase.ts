// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDsnbgL6wiJVzac_ChIR1uVHj8R6MhS0Ts",
  authDomain: "digitalforensics-8dc99.firebaseapp.com",
  projectId: "digitalforensics-8dc99",
  storageBucket: "digitalforensics-8dc99.firebasestorage.app",
  messagingSenderId: "178905495107",
  appId: "1:178905495107:web:bd1e07a8b8fff695c5c6f6",
  measurementId: "G-QMFYYBYMWZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);

export default app;