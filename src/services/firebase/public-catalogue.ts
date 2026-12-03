import type { Product } from "../../types/content";

const firebaseConfig = {
  apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: import.meta.env.PUBLIC_FIREBASE_PROJECT_ID ?? "",
  appId: import.meta.env.PUBLIC_FIREBASE_APP_ID ?? "",
};

export const publicFirebaseReady = Object.values(firebaseConfig).every(Boolean);

export async function getPublicPublishedProducts(): Promise<Product[]> {
  if (!publicFirebaseReady) return [];
  const [{ initializeApp, getApps }, { collection, getDocs, getFirestore, query, where }] = await Promise.all([
    import("firebase/app"),
    import("firebase/firestore"),
  ]);
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const snapshot = await getDocs(
    query(collection(db, "products"), where("status", "==", "published")),
  );
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as Product);
}
