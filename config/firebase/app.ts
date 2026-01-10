import { initializeApp, getApp, getApps } from "firebase/app";
import type { FirebaseApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyBzQLHDxsG96BBWF3__P5Ks50Mg0FC-JVw",
  authDomain: "imageediting-61bda.firebaseapp.com",
  projectId:"imageediting-61bda",
  storageBucket:"imageediting-61bda.firebasestorage.app",
  messagingSenderId: "1012998002210",
  appId: "1:1012998002210:web:8c9df8f8a74087d4f81c7b "
};

// Singleton pattern for Firebase initialization
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

export default app;