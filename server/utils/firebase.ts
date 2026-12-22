import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

export function useFirestore() {
  const config = useRuntimeConfig();

  if (!getApps().length) {
    const projectId = config.firebaseProjectId?.trim();
    const clientEmail = config.firebaseClientEmail?.trim();
    let privateKey = config.firebasePrivateKey?.trim();

    if (!projectId || !clientEmail || !privateKey) {
      throw new Error(
        "Отсутствуют переменные FIREBASE_* в настройках окружения",
      );
    }

    // Убираем внешние кавычки, если Vercel сохранил их как часть строки, и восстанавливаем переносы
    privateKey = privateKey.replace(/^["']|["']$/g, "").replace(/\\n/g, "\n");

    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  }

  return getFirestore();
}
