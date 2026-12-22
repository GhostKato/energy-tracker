export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const token = String(query.token || "").trim();

  if (!token) {
    return { linked: false, active: false, groupIds: [] };
  }

  const db = useFirestore();
  const snap = await db
    .collection("subscribers")
    .where("linkToken", "==", token)
    .limit(1)
    .get();

  if (snap.empty) {
    return { linked: false, active: false, groupIds: [] };
  }

  const data = snap.docs[0]!.data();
  return {
    linked: true,
    active: Boolean(data.active),
    groupIds: Array.isArray(data.groupIds) ? data.groupIds : [],
  };
});
