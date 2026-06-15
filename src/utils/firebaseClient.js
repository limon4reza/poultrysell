import { getApp, getApps, initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
  signInAnonymously,
} from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDLGxPie0wUIZETYwRLYQCiJLrWss2aqNA",
  authDomain: "poultrysell-849e1.firebaseapp.com",
  projectId: "poultrysell-849e1",
  storageBucket: "poultrysell-849e1.firebasestorage.app",
  messagingSenderId: "788674684345",
  appId: "1:788674684345:web:8bafe4e3d48f6516f08268",
};

let authInstance;
let dbInstance;

export function getFirebaseApp() {
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}

export function getFirebaseAuth() {
  if (authInstance) return authInstance;

  const app = getFirebaseApp();
  try {
    authInstance = initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    });
  } catch {
    authInstance = getAuth(app);
  }

  return authInstance;
}

export function getFirebaseDb() {
  if (dbInstance) return dbInstance;

  const app = getFirebaseApp();
  try {
    dbInstance = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    dbInstance = getFirestore(app);
  }

  return dbInstance;
}

export async function getCloudUser() {
  const auth = getFirebaseAuth();
  if (auth.currentUser) return auth.currentUser;

  const credential = await signInAnonymously(auth);
  return credential.user;
}
