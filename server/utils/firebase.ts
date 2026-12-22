import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

export function useFirestore() {
  const config = useRuntimeConfig();

  if (!getApps().length) {
    if (
      !config.firebaseProjectId ||
      !config.firebaseClientEmail ||
      !config.firebasePrivateKey
    ) {
      throw new Error("Отсутствуют переменные FIREBASE_* в .env");
    }

    initializeApp({
      credential: cert({
        projectId: config.firebaseProjectId,
        clientEmail: config.firebaseClientEmail,
        privateKey: config.firebasePrivateKey.replace(/\\n/g, "\n"),
      }),
    });
  }

  return getFirestore();
}
