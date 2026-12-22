import { FieldValue } from "firebase-admin/firestore";

const VALID_LANGS = new Set(["ua", "en", "ru"]);

export default defineEventHandler(async (event) => {
  const db = useFirestore();

  if (event.method === "POST") {
    const body = await readBody(event);
    const token = String(body?.token || "").trim();
    const lang = String(body?.lang || "").trim();

    if (!token || !VALID_LANGS.has(lang)) {
      return { ok: false };
    }

    const snap = await db
      .collection("subscribers")
      .where("linkToken", "==", token)
      .limit(1)
      .get();

    if (!snap.empty) {
      await snap.docs[0]!.ref.update({
        lang,
        updatedAt: FieldValue.serverTimestamp(),
      });
    }
    return { ok: true };
  }

  const query = getQuery(event);
  const token = String(query.token || "").trim();

  if (!token) {
    return { linked: false, active: false, groupIds: [], lang: "ua" };
  }

  const snap = await db
    .collection("subscribers")
    .where("linkToken", "==", token)
    .limit(1)
    .get();

  if (snap.empty) {
    return { linked: false, active: false, groupIds: [], lang: "ua" };
  }

  const data = snap.docs[0]!.data();
  return {
    linked: true,
    active: Boolean(data.active),
    groupIds: Array.isArray(data.groupIds) ? data.groupIds : [],
    lang: VALID_LANGS.has(data.lang) ? data.lang : "ua",
  };
});
