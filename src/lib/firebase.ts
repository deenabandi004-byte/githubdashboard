import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getFirestore, Firestore } from "firebase/firestore";
import { getAuth, Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const hasConfig =
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId;

let app: FirebaseApp | undefined;
let db: Firestore | undefined;
let auth: Auth | undefined;

function initFirebase() {
  if (app) return app;
  if (!hasConfig) return undefined;
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : (getApps()[0] as FirebaseApp);
  db = getFirestore(app);
  if (typeof window !== "undefined") {
    auth = getAuth(app);
  }
  return app;
}

if (hasConfig) {
  initFirebase();
}

export { app, db, auth };
export const getDb = () => {
  if (!db && hasConfig) initFirebase();
  return db;
};
export const getAuthInstance = () => auth;
