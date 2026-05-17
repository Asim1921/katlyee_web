"use client";

import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFirebaseApp } from "./config";

const databaseId = process.env.NEXT_PUBLIC_FIRESTORE_DATABASE_ID ?? "";

export function getClientAuth() {
  return getAuth(getFirebaseApp());
}

export function getClientFirestore() {
  const app = getFirebaseApp();
  if (databaseId) {
    return getFirestore(app, databaseId);
  }
  return getFirestore(app);
}
