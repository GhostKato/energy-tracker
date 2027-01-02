import { buildSignature } from "../telegram/webhook.post";
import {
  formatScheduleMessage,
  sendTelegramMessage,
} from "../../utils/telegramBot";
import { buildScheduleKeyboard } from "../../utils/telegramKeyboards";
import type { BotLang } from "../../utils/telegramTexts";
import { normalizeRegion, type RegionId } from "../../../shared/utils/regions";
import { isScheduleDateOutdated } from "../../../shared/utils/dateFormat";
import type { ScheduleResponse } from "../../utils/providers";

const BATCH_SIZE = 15;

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

  const now = new Date();
  const kyivHour = Number(
    now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      hour12: false,
      timeZone: "Europe/Kyiv",
    }),
  );

  if (kyivHour < 8) {
    return { ok: true, sent: 0, reason: "Тихие часы (00:00–08:00)" };
  }

  const db = useFirestore();
  const snapshot = await db
    .collection("subscribers")
    .where("active", "==", true)
    .get();

  if (snapshot.empty) {
    return { ok: true, sent: 0, reason: "Нет активных подписчиков" };
  }

  const activeRegions = new Set<RegionId>();
  for (const doc of snapshot.docs) {
    const sub = doc.data();
    if (sub.chatId) {
      activeRegions.add(normalizeRegion(sub.region));
    }
  }

  const schedulesByRegion = new Map<RegionId, ScheduleResponse>();
  for (const reg of activeRegions) {
    const sch = await fetchRegionSchedule(reg);
    if (sch.source !== "live") continue;

    const hasTomorrow = Boolean(
      sch.tomorrow && sch.tomorrow.schedules.length > 0,
    );
    if (isScheduleDateOutdated(sch.dateLabel, now) && !hasTomorrow) {
      continue;
    }

    schedulesByRegion.set(reg, sch);
  }

  if (schedulesByRegion.size === 0) {
    return { ok: true, sent: 0, reason: "Нет актуальных обновлений" };
  }

  const tasks: Array<{
    doc: FirebaseFirestore.QueryDocumentSnapshot;
    chatId: number | string;
    text: string;
    userLang: BotLang;
    signature: string;
  }> = [];

  for (const doc of snapshot.docs) {
    const sub = doc.data();
    if (!sub.chatId) continue;

    const userRegion = normalizeRegion(sub.region);
    const schedule = schedulesByRegion.get(userRegion);
    if (!schedule) continue;

    const groupIds: string[] = Array.isArray(sub.groupIds) ? sub.groupIds : [];
    const userLang: BotLang =
      sub.lang === "en" || sub.lang === "ru" || sub.lang === "ua"
        ? sub.lang
        : "ua";
    const L = getBotTexts(userLang);

    const currentSignature = buildSignature(schedule, groupIds);

    if (!currentSignature || sub.lastSentSignature === currentSignature) {
      continue;
    }

    const text = formatScheduleMessage(schedule, groupIds, userLang);
    tasks.push({
      doc,
      chatId: sub.chatId,
      text: `${L.updateHeader}\n\n${text}`,
      userLang,
      signature: currentSignature,
    });
  }

  let sentCount = 0;

  for (let i = 0; i < tasks.length; i += BATCH_SIZE) {
    const chunk = tasks.slice(i, i + BATCH_SIZE);
    const batch = db.batch();
    let hasBatchWrites = false;

    const results = await Promise.allSettled(
      chunk.map((task) =>
        sendTelegramMessage(
          task.chatId,
          task.text,
          buildScheduleKeyboard(task.userLang),
        ),
      ),
    );

    results.forEach((res, idx) => {
      const task = chunk[idx]!;
      if (res.status === "fulfilled") {
        batch.update(task.doc.ref, { lastSentSignature: task.signature });
        hasBatchWrites = true;
        sentCount++;
      } else if (res.reason?.response?.status === 403) {
        batch.update(task.doc.ref, { active: false });
        hasBatchWrites = true;
      }
    });

    if (hasBatchWrites) {
      await batch.commit();
    }
  }

  return {
    ok: true,
    sent: sentCount,
    checked: snapshot.size,
  };
});
