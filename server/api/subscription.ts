import { FieldValue } from "firebase-admin/firestore";
import {
  DEFAULT_REGION,
  normalizeRegion,
  REGIONS,
} from "../../shared/utils/regions";
import { sendTelegramMessage } from "../utils/telegramBot";
import { buildResumeKeyboard } from "../../server/utils/telegramKeyboards";
import { getBotTexts, type BotLang } from "../../server/utils/telegramTexts";

const VALID_LANGS = new Set<BotLang>(["ua", "en", "ru"]);
const VALID_REGIONS = new Set<string>(REGIONS.map((r) => r.id));

export default defineEventHandler(async (event) => {
  const db = useFirestore();

  if (event.method === "POST") {
    const body = await readBody(event);
    const token = String(body?.token || "").trim();
    const lang = body?.lang ? String(body.lang).trim() : "";
    const region = body?.region ? String(body.region).trim() : "";
    const hasActiveFlag = typeof body?.active === "boolean";

    if (
      !token ||
      (!VALID_LANGS.has(lang as BotLang) &&
        !VALID_REGIONS.has(region) &&
        !hasActiveFlag)
    ) {
      return { ok: false };
    }

    const snap = await db
      .collection("subscribers")
      .where("linkToken", "==", token)
      .limit(1)
      .get();

    if (!snap.empty) {
      const doc = snap.docs[0]!;
      const docData = doc.data() || {};
      const updates: Record<string, any> = {
        updatedAt: FieldValue.serverTimestamp(),
      };

      if (VALID_LANGS.has(lang as BotLang)) updates.lang = lang;
      if (VALID_REGIONS.has(region)) {
        updates.region = normalizeRegion(region);
        updates.groupIds = Array.isArray(body?.groupIds) ? body.groupIds : [];
        updates.lastSentSignature = null;
      }
      if (hasActiveFlag) {
        updates.active = body.active;
      }

      await doc.ref.update(updates);

      if (hasActiveFlag && body.active === false && docData.chatId) {
        const userLang: BotLang = VALID_LANGS.has(docData.lang)
          ? docData.lang
          : "ua";
        const L = getBotTexts(userLang);

        try {
          await sendTelegramMessage(
            docData.chatId,
            L.unsubscribed,
            buildResumeKeyboard(userLang),
          );
        } catch {}
      }
    }
    return { ok: true };
  }

  const query = getQuery(event);
  const token = String(query.token || "").trim();

  if (!token) {
    return {
      linked: false,
      active: false,
      groupIds: [],
      lang: "ua",
      region: DEFAULT_REGION,
    };
  }

  const snap = await db
    .collection("subscribers")
    .where("linkToken", "==", token)
    .limit(1)
    .get();

  if (snap.empty) {
    return {
      linked: false,
      active: false,
      groupIds: [],
      lang: "ua",
      region: DEFAULT_REGION,
    };
  }

  const data = snap.docs[0]!.data();
  return {
    linked: true,
    active: Boolean(data.active),
    groupIds: Array.isArray(data.groupIds) ? data.groupIds : [],
    lang: VALID_LANGS.has(data.lang) ? data.lang : "ua",
    region: normalizeRegion(data.region),
  };
});
