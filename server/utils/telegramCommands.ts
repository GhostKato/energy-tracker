import { FieldValue, type Firestore } from "firebase-admin/firestore";
import { FALLBACK_GROUP_IDS, fetchRegionSchedule } from "./providers";
import { handleAdminCommands } from "./telegramAdmin";
import { formatScheduleMessage, sendTelegramMessage } from "./telegramBot";
import {
  normalizeRegion,
  REGIONS,
  type RegionId,
} from "../../shared/utils/regions";
import { buildSignature } from "../api/telegram/webhook.post";
import {
  buildGroupsKeyboard,
  buildRegionsKeyboard,
  buildResumeKeyboard,
  buildScheduleKeyboard,
} from "./telegramKeyboards";
import {
  getBotTexts,
  getRegionLabelForBot,
  type BotLang,
} from "./telegramTexts";

const VALID_LANGS = new Set<BotLang>(["ua", "en", "ru"]);
const VALID_REGIONS = new Set<string>(REGIONS.map((r) => r.id));

function sortGroups(groups: string[]): string[] {
  return [...groups].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }),
  );
}

function extractGroupIds(raw: string, validGroups: string[]): string[] {
  const validSet = new Set(validGroups);
  const matches = raw.match(/\b\d{1,2}\.\d{1,2}\b/g) || [];
  return sortGroups(
    Array.from(new Set(matches.filter((g) => validSet.has(g)))),
  );
}

export async function handleTelegramCommand(message: any, db: Firestore) {
  if (!message?.chat?.id) return;

  const chatId = String(message.chat.id);
  const text: string = (message.text || "").trim();
  const subRef = db.collection("subscribers").doc(chatId);

  if (text.startsWith("/start")) {
    const param = text.split(" ")[1] || "";
    let linkToken: string | null = null;
    let parsedLang: BotLang | null = null;
    let parsedRegion: RegionId | null = null;
    let rawParsedGroups: string[] = [];

    if (param) {
      const tokenMatch = param.match(/(?:^|_)t_([a-zA-Z0-9]+)/);
      if (tokenMatch?.[1]) linkToken = tokenMatch[1];

      const langMatch = param.match(/(?:^|_)l_(ua|en|ru)/);
      if (langMatch?.[1] && VALID_LANGS.has(langMatch[1] as BotLang)) {
        parsedLang = langMatch[1] as BotLang;
      }

      const regionMatch = param.match(/(?:^|_)r_([a-z-]+)/);
      if (regionMatch?.[1] && VALID_REGIONS.has(regionMatch[1])) {
        parsedRegion = normalizeRegion(regionMatch[1]);
      }

      const groupsMatch = param.match(/(?:^|_)g_([0-9_-]+)/);
      if (groupsMatch?.[1]) {
        rawParsedGroups = groupsMatch[1]
          .split("-")
          .map((s) => s.replace("_", "."));
      }
    }

    const existingSnap = await subRef.get();
    const existingRegion = normalizeRegion(existingSnap.data()?.region);
    const finalRegion = parsedRegion || existingRegion;
    const isRegionChangedOnStart = Boolean(
      parsedRegion && parsedRegion !== existingRegion,
    );

    const schedule = await fetchRegionSchedule(finalRegion);
    const validGroups =
      schedule.schedules.length > 0
        ? schedule.schedules.map((g) => g.id)
        : FALLBACK_GROUP_IDS;
    const validSet = new Set(validGroups);
    const parsedGroups = sortGroups(
      Array.from(new Set(rawParsedGroups.filter((g) => validSet.has(g)))),
    );

    await subRef.set(
      {
        chatId: message.chat.id,
        username: message.from?.username || null,
        firstName: message.from?.first_name || null,
        region: finalRegion,
        ...(linkToken ? { linkToken } : {}),
        ...(parsedLang ? { lang: parsedLang } : {}),
        ...(parsedGroups.length > 0
          ? { groupIds: parsedGroups }
          : isRegionChangedOnStart
            ? { groupIds: [] }
            : {}),
        active: true,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    const docSnap = await subRef.get();
    const docData = docSnap.data() || {};
    const savedGroups: string[] = docData.groupIds || [];
    const userLang: BotLang = VALID_LANGS.has(docData.lang)
      ? docData.lang
      : "ua";
    const userRegion: RegionId = normalizeRegion(docData.region);
    const L = getBotTexts(userLang);

    const summary = formatScheduleMessage(schedule, savedGroups, userLang);
    const sig = buildSignature(schedule, savedGroups);

    const regionTitle = getRegionLabelForBot(userRegion, userLang);
    const welcome = [
      L.welcomeTitle,
      savedGroups.length > 0
        ? L.subGroups(savedGroups.join(", "))
        : L.subAll(regionTitle),
      "",
      summary,
    ].join("\n");

    await sendTelegramMessage(chatId, welcome, buildScheduleKeyboard(userLang));
    if (sig) {
      await subRef.set({ lastSentSignature: sig }, { merge: true });
    }
    return;
  }

  if (await handleAdminCommands(message, db)) {
    return;
  }

  const docSnap = await subRef.get();
  const docData = docSnap.data() || {};
  const userLang: BotLang = VALID_LANGS.has(docData.lang) ? docData.lang : "ua";
  const userRegion: RegionId = normalizeRegion(docData.region);
  const L = getBotTexts(userLang);

  if (text.startsWith("/groups") || text.startsWith("/group")) {
    const savedGroups: string[] = Array.isArray(docData.groupIds)
      ? docData.groupIds
      : [];
    const schedule = await fetchRegionSchedule(userRegion);
    const availableGroups =
      schedule.schedules.length > 0
        ? schedule.schedules.map((g) => g.id)
        : FALLBACK_GROUP_IDS;

    await sendTelegramMessage(
      chatId,
      L.chooseGroups,
      buildGroupsKeyboard(savedGroups, userLang, availableGroups),
    );
    return;
  }

  if (text.startsWith("/region")) {
    await sendTelegramMessage(
      chatId,
      L.chooseRegion,
      buildRegionsKeyboard(userRegion, userLang),
    );
    return;
  }

  if (text.startsWith("/lang")) {
    const arg = text.split(" ")[1]?.toLowerCase() as BotLang | undefined;
    if (arg && VALID_LANGS.has(arg)) {
      await subRef.set(
        { lang: arg, updatedAt: FieldValue.serverTimestamp() },
        { merge: true },
      );
      await sendTelegramMessage(chatId, getBotTexts(arg).langChanged);
      return;
    }

    await sendTelegramMessage(chatId, L.chooseLang, {
      inline_keyboard: [
        [
          { text: "English", callback_data: "set_lang_en" },
          { text: "Українська", callback_data: "set_lang_ua" },
          { text: "Русский", callback_data: "set_lang_ru" },
        ],
      ],
    });
    return;
  }

  if (text === "/stop") {
    await subRef.set(
      { active: false, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
    await sendTelegramMessage(
      chatId,
      L.unsubscribed,
      buildResumeKeyboard(userLang),
    );
    return;
  }

  if (text === "/status") {
    const savedGroups: string[] = docData.groupIds || [];
    const schedule = await fetchRegionSchedule(userRegion);
    await sendTelegramMessage(
      chatId,
      formatScheduleMessage(schedule, savedGroups, userLang),
      buildScheduleKeyboard(userLang),
    );
    return;
  }

  const schedule = await fetchRegionSchedule(userRegion);
  const validGroups =
    schedule.schedules.length > 0
      ? schedule.schedules.map((g) => g.id)
      : FALLBACK_GROUP_IDS;
  const inputGroups = extractGroupIds(text, validGroups);

  if (inputGroups.length > 0) {
    const sig = buildSignature(schedule, inputGroups);

    await subRef.set(
      {
        chatId: message.chat.id,
        groupIds: inputGroups,
        active: true,
        ...(sig ? { lastSentSignature: sig } : {}),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    await sendTelegramMessage(
      chatId,
      `${L.groupsSaved(inputGroups.join(", "))}\n\n${formatScheduleMessage(schedule, inputGroups, userLang)}`,
      buildScheduleKeyboard(userLang),
    );
    return;
  }

  await sendTelegramMessage(chatId, L.helpPrompt);
}
