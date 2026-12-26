import { buildSignature } from "../telegram/webhook.post";
import {
  buildScheduleKeyboard,
  getBotTexts,
  type BotLang,
} from "../../utils/telegramBot";
import { normalizeRegion, type RegionId } from "../../../shared/utils/regions";
import type { ScheduleResponse } from "../../utils/dtekSchedule";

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

  const kyivHour = Number(
    new Date().toLocaleTimeString("en-GB", {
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
    if (sch.source === "live") {
      schedulesByRegion.set(reg, sch);
    }
  }

  if (schedulesByRegion.size === 0) {
    return { ok: true, sent: 0, reason: "Источники временно недоступны" };
  }

  let sentCount = 0;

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

    try {
      const text = formatScheduleMessage(schedule, groupIds, userLang);
      await sendTelegramMessage(
        sub.chatId,
        `${L.updateHeader}\n\n${text}`,
        buildScheduleKeyboard(userLang),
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
