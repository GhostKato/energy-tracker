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

  const schedule = await fetchOdesaSchedule();

  if (schedule.source !== "live") {
    return { ok: true, sent: 0, reason: "Источник временно недоступен" };
  }

  const db = useFirestore();
  const snapshot = await db
    .collection("subscribers")
    .where("active", "==", true)
    .get();

  if (snapshot.empty) {
    return { ok: true, sent: 0, reason: "Нет активных подписчиков" };
  }

  let sentCount = 0;

  for (const doc of snapshot.docs) {
    const sub = doc.data();
    if (!sub.chatId) continue;

    const groupId: string | null = sub.groupId || null;
    const targetGroup = groupId
      ? schedule.schedules.find((g) => g.id === groupId)
      : null;

    const currentSignature = JSON.stringify({
      date: schedule.dateLabel,
      mode: schedule.mode,
      attention: schedule.attentionText,
      hours: targetGroup
        ? targetGroup.hours
        : schedule.schedules.map((g) => g.hours),
    });

    // Если график для этого подписчика с прошлой отправки не менялся — молчим
    if (sub.lastSentSignature === currentSignature) {
      continue;
    }

    try {
      const text = formatScheduleMessage(schedule, groupId);
      await sendTelegramMessage(
        sub.chatId,
        `🔔 <b>Оновлення графіка!</b>\n\n${text}`,
      );

      await doc.ref.update({ lastSentSignature: currentSignature });
      sentCount++;
    } catch (err: any) {
      if (err?.response?.status === 403) {
        await doc.ref.update({ active: false });
      }
    }
  }

  return {
    ok: true,
    sent: sentCount,
    checked: snapshot.size,
  };
});
