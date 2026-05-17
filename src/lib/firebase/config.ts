import { FirebaseApp, FirebaseOptions, getApp, getApps, initializeApp } from "firebase/app";

/** Web app config from Firebase Console (project kaytlee). */
export const KAYTLEE_FIREBASE_DEFAULTS = {
  apiKey: "AIzaSyAHxlYpeem4n6ioFo2C6veDzcJfB9PjWJU",
  authDomain: "kaytlee.firebaseapp.com",
  projectId: "kaytlee",
  storageBucket: "kaytlee.firebasestorage.app",
  messagingSenderId: "195847953776",
  appId: "1:195847953776:web:d2d350d215d7a700ae03b5",
  measurementId: "G-RPTZX1LXG9",
} as const;

export function resolveFirebaseOptions(): FirebaseOptions {
  const measurementId =
    process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID?.trim() ||
    KAYTLEE_FIREBASE_DEFAULTS.measurementId;

  return {
    apiKey:
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() ||
      KAYTLEE_FIREBASE_DEFAULTS.apiKey,
    authDomain:
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ||
      KAYTLEE_FIREBASE_DEFAULTS.authDomain,
    projectId:
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
      KAYTLEE_FIREBASE_DEFAULTS.projectId,
    storageBucket:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ||
      KAYTLEE_FIREBASE_DEFAULTS.storageBucket,
    messagingSenderId:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() ||
      KAYTLEE_FIREBASE_DEFAULTS.messagingSenderId,
    appId:
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim() ||
      KAYTLEE_FIREBASE_DEFAULTS.appId,
    ...(measurementId ? { measurementId } : {}),
  };
}

export function isFirebaseConfigured(): boolean {
  const { apiKey, appId } = resolveFirebaseOptions();
  return Boolean(apiKey && appId);
}

export function getFirebaseApp(): FirebaseApp {
  if (!isFirebaseConfigured()) {
    throw new Error("FIREBASE_NOT_CONFIGURED");
  }
  const options = resolveFirebaseOptions();
  return getApps().length ? getApp() : initializeApp(options);
}

export function getSecondaryFirebaseApp(name: string): FirebaseApp {
  if (!isFirebaseConfigured()) {
    throw new Error("FIREBASE_NOT_CONFIGURED");
  }
  const options = resolveFirebaseOptions();
  try {
    return getApp(name);
  } catch {
    return initializeApp(options, name);
  }
}
