import { FieldValue } from "firebase-admin/firestore";
import type { ScheduleResponse } from "../../utils/dtekSchedule";
import { getBotTexts, type BotLang } from "../../utils/telegram";

const VALID_GROUPS = new Set([
  "1.1",
  "1.2",
  "2.1",
  "2.2",
  "3.1",
  "3.2",
  "4.1",
  "4.2",
  "5.1",
  "5.2",
  "6.1",
  "6.2",
]);

const VALID_LANGS = new Set<BotLang>(["ua", "en", "ru"]);

function extractGroupIds(raw: string): string[] {
  const matches = raw.match(/[1-6]\.[1-2]/g) || [];
  return Array.from(new Set(matches.filter((g) => VALID_GROUPS.has(g)))).sort();
}

export function buildSignature(schedule: ScheduleResponse, groupIds: string[]) {
  if (schedule.source !== "live") return null;
  const targetSchedules =
    groupIds.length > 0
      ? schedule.schedules.filter((g) => groupIds.includes(g.id))
      : schedule.schedules;

  return JSON.stringify({
    date: schedule.dateLabel,
    mode: schedule.mode,
    attention: schedule.attentionText,
    hours: targetSchedules.map((g) => ({ id: g.id, hours: g.hours })),
  });
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const db = useFirestore();

  // Обработка нажатия инлайн-кнопок смены языка
  if (body?.callback_query) {
    const cb = body.callback_query;
    const chatId = String(cb.message?.chat?.id || "");
    const data: string = cb.data || "";

    if (chatId && data.startsWith("set_lang_")) {
      const newLang = data.replace("set_lang_", "") as BotLang;
      if (VALID_LANGS.has(newLang)) {
        const subRef = db.collection("subscribers").doc(chatId);
        await subRef.set(
          { lang: newLang, updatedAt: FieldValue.serverTimestamp() },
          { merge: true },
        );
        const L = getBotTexts(newLang);
        await sendTelegramMessage(chatId, L.langChanged);
      }
    }
    return { ok: true };
  }

  const message = body?.message;
  if (!message?.chat?.id) {
    return { ok: true };
  }

  const chatId = String(message.chat.id);
  const text: string = (message.text || "").trim();
  const subRef = db.collection("subscribers").doc(chatId);

  // 1. Команда /start (включая /start t_<token>_l_<lang>_g_4_1-4_2 с сайта)
  if (text.startsWith("/start")) {
    const param = text.split(" ")[1] || "";
    let linkToken: string | null = null;
    let parsedLang: BotLang | null = null;
    let parsedGroups: string[] = [];

    if (param) {
      const tokenMatch = param.match(/(?:^|_)t_([a-zA-Z0-9]+)/);
      if (tokenMatch?.[1]) linkToken = tokenMatch[1];

      const langMatch = param.match(/(?:^|_)l_(ua|en|ru)/);
      if (langMatch?.[1] && VALID_LANGS.has(langMatch[1] as BotLang)) {
        parsedLang = langMatch[1] as BotLang;
      }

      const groupsMatch = param.match(/(?:^|_)g_([0-9_-]+)/);
      if (groupsMatch?.[1]) {
        const rawList = groupsMatch[1]
          .split("-")
          .map((s) => s.replace("_", "."));
        parsedGroups = Array.from(
          new Set(rawList.filter((g) => VALID_GROUPS.has(g))),
        ).sort();
      }
    }

    await subRef.set(
      {
        chatId: message.chat.id,
        username: message.from?.username || null,
        firstName: message.from?.first_name || null,
        region: "odesa",
        ...(linkToken ? { linkToken } : {}),
        ...(parsedLang ? { lang: parsedLang } : {}),
        ...(parsedGroups.length > 0 ? { groupIds: parsedGroups } : {}),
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
    const L = getBotTexts(userLang);

    const schedule = await fetchOdesaSchedule();
    const summary = formatScheduleMessage(schedule, savedGroups, userLang);
    const sig = buildSignature(schedule, savedGroups);

    const welcome = [
      L.welcomeTitle,
      savedGroups.length > 0 ? L.subGroups(savedGroups.join(", ")) : L.subAll,
      "",
      summary,
    ].join("\n");

    await sendTelegramMessage(chatId, welcome);
    if (sig) {
      await subRef.set({ lastSentSignature: sig }, { merge: true });
    }
    return { ok: true };
  }

  const docSnap = await subRef.get();
  const docData = docSnap.data() || {};
  const userLang: BotLang = VALID_LANGS.has(docData.lang) ? docData.lang : "ua";
  const L = getBotTexts(userLang);

  // 2. Смена языка /lang
  if (text.startsWith("/lang")) {
    const arg = text.split(" ")[1]?.toLowerCase() as BotLang | undefined;
    if (arg && VALID_LANGS.has(arg)) {
      await subRef.set(
        { lang: arg, updatedAt: FieldValue.serverTimestamp() },
        { merge: true },
      );
      await sendTelegramMessage(chatId, getBotTexts(arg).langChanged);
      return { ok: true };
    }

    await sendTelegramMessage(chatId, L.chooseLang, {
      inline_keyboard: [
        [
          { text: "🇬🇧 English", callback_data: "set_lang_en" },
          { text: "🇺🇦 Українська", callback_data: "set_lang_ua" },
          { text: "🇷🇺 Русский", callback_data: "set_lang_ru" },
        ],
      ],
    });
    return { ok: true };
  }

  // 3. Отписка /stop
  if (text === "/stop") {
    await subRef.set(
      { active: false, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
    await sendTelegramMessage(chatId, L.unsubscribed);
    return { ok: true };
  }

  // 4. Запрос графика вручную /status
  if (text === "/status") {
    const savedGroups: string[] = docData.groupIds || [];
    const schedule = await fetchOdesaSchedule();
    await sendTelegramMessage(
      chatId,
      formatScheduleMessage(schedule, savedGroups, userLang),
    );
    return { ok: true };
  }

  // 5. Ввод одной или нескольких групп в чат
  const inputGroups = extractGroupIds(text);
  if (inputGroups.length > 0) {
    const schedule = await fetchOdesaSchedule();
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
    );
    return { ok: true };
  }

  await sendTelegramMessage(chatId, L.helpPrompt);
  return { ok: true };
});
