export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const query = getQuery(event);
  const authHeader = getHeader(event, "authorization");

  const isAuthorized =
    query.secret === config.cronSecret ||
    authHeader === `Bearer ${config.cronSecret}`;

  if (!config.cronSecret || !isAuthorized) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }

  const db = useFirestore();
  const snapshot = await db
    .collection("subscribers")
    .where("active", "==", true)
    .get();

  if (snapshot.empty) {
    return { ok: true, sent: 0, message: "Нет активных подписчиков" };
  }

  const schedule = await fetchOdesaSchedule();
  let sentCount = 0;

  for (const doc of snapshot.docs) {
    const sub = doc.data();
    if (!sub.chatId) continue;

    try {
      const text = formatScheduleMessage(schedule, sub.groupId || null);
      await sendTelegramMessage(sub.chatId, text);
      sentCount++;
    } catch (err: any) {
      if (err?.response?.status === 403) {
        await doc.ref.update({ active: false });
      }
    }
  }

  return { ok: true, sent: sentCount, total: snapshot.size };
});
