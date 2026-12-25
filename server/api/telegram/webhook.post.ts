import { FieldValue } from "firebase-admin/firestore";
import type { ScheduleResponse } from "../../utils/dtekSchedule";
import {
  answerTelegramCallback,
  buildGroupsKeyboard,
  buildResumeKeyboard,
  buildScheduleKeyboard,
  editTelegramMessageText,
  editTelegramReplyMarkup,
  getBotTexts,
  type BotLang,
} from "../../utils/telegram";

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
  const filterGroups = (list: ScheduleResponse["schedules"]) =>
    groupIds.length > 0 ? list.filter((g) => groupIds.includes(g.id)) : list;

  return JSON.stringify({
    date: schedule.dateLabel,
    mode: schedule.mode,
    attention: schedule.attentionText,
    hours: filterGroups(schedule.schedules).map((g) => ({
      id: g.id,
      hours: g.hours,
    })),
    tomorrow: schedule.tomorrow
      ? {
          date: schedule.tomorrow.dateLabel,
          hours: filterGroups(schedule.tomorrow.schedules).map((g) => ({
            id: g.id,
            hours: g.hours,
          })),
        }
      : null,
  });
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const db = useFirestore();

  // Обработка нажатий инлайн-кнопок
  if (body?.callback_query) {
    const cb = body.callback_query;
    const chatId = String(cb.message?.chat?.id || "");
    const messageId = Number(cb.message?.message_id || 0);
    const data: string = cb.data || "";

    if (cb.id) {
      await answerTelegramCallback(cb.id).catch(() => {});
    }

    if (!chatId) return { ok: true };

    const subRef = db.collection("subscribers").doc(chatId);
    const docSnap = await subRef.get();
    const docData = docSnap.data() || {};
    const userLang: BotLang = VALID_LANGS.has(docData.lang)
      ? docData.lang
      : "ua";
    const L = getBotTexts(userLang);

    // А. Смена языка
    if (data.startsWith("set_lang_")) {
      const newLang = data.replace("set_lang_", "") as BotLang;
      if (VALID_LANGS.has(newLang)) {
        await subRef.set(
          { lang: newLang, updatedAt: FieldValue.serverTimestamp() },
          { merge: true },
        );
        if (messageId) {
          await editTelegramReplyMarkup(chatId, messageId).catch(() => {});
        }
        await sendTelegramMessage(chatId, getBotTexts(newLang).langChanged);
      }
      return { ok: true };
    }

    // Б. Переключение отдельной группы в сетке /groups
    if (data.startsWith("toggle_grp_")) {
      const grp = data.replace("toggle_grp_", "");
      if (VALID_GROUPS.has(grp)) {
        const currentGroups: string[] = Array.isArray(docData.groupIds)
          ? docData.groupIds
          : [];
        const nextGroups = currentGroups.includes(grp)
          ? currentGroups.filter((g) => g !== grp)
          : [...currentGroups, grp].sort();

        await subRef.set(
          {
            chatId: cb.message.chat.id,
            groupIds: nextGroups,
            active: true,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true },
        );

        if (messageId) {
          await editTelegramReplyMarkup(
            chatId,
            messageId,
            buildGroupsKeyboard(nextGroups, userLang),
          ).catch(() => {});
        }
      }
      return { ok: true };
    }

    // В. Очистка всех выбранных групп
    if (data === "clear_grps") {
      await subRef.set(
        {
          chatId: cb.message.chat.id,
          groupIds: [],
          active: true,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );

      if (messageId) {
        await editTelegramReplyMarkup(
          chatId,
          messageId,
          buildGroupsKeyboard([], userLang),
        ).catch(() => {});
      }
      return { ok: true };
    }

    // Г. Кнопка "Готово" — убираем клавиатуру и присылаем статус графика
    if (data === "done_grps") {
      if (messageId) {
        await editTelegramReplyMarkup(chatId, messageId).catch(() => {});
      }

      const savedGroups: string[] = Array.isArray(docData.groupIds)
        ? docData.groupIds
        : [];
      const schedule = await fetchOdesaSchedule();
      const sig = buildSignature(schedule, savedGroups);

      if (sig) {
        await subRef.set({ lastSentSignature: sig }, { merge: true });
      }

      const header =
        savedGroups.length > 0
          ? L.groupsSaved(savedGroups.join(", "))
          : L.groupsAllSaved;

      await sendTelegramMessage(
        chatId,
        `${header}\n\n${formatScheduleMessage(schedule, savedGroups, userLang)}`,
        buildScheduleKeyboard(userLang),
      );
      return { ok: true };
    }

    // Д. Кнопка "🔄 Статус" — обновляем график прямо в этом сообщении
    if (data === "refresh_status") {
      const savedGroups: string[] = Array.isArray(docData.groupIds)
        ? docData.groupIds
        : [];
      const schedule = await fetchOdesaSchedule();
      const freshText = formatScheduleMessage(schedule, savedGroups, userLang);

      if (messageId) {
        await editTelegramMessageText(
          chatId,
          messageId,
          freshText,
          buildScheduleKeyboard(userLang),
        ).catch(() => {});
      }
      return { ok: true };
    }

    // Е. Кнопка "⚙️ Группы"
    if (data === "open_groups") {
      const savedGroups: string[] = Array.isArray(docData.groupIds)
        ? docData.groupIds
        : [];
      await sendTelegramMessage(
        chatId,
        L.chooseGroups,
        buildGroupsKeyboard(savedGroups, userLang),
      );
      return { ok: true };
    }

    // Ж. Кнопка "🌐 Язык"
    if (data === "open_lang") {
      await sendTelegramMessage(chatId, L.chooseLang, {
        inline_keyboard: [
          [
            { text: "English", callback_data: "set_lang_en" },
            { text: "Українська", callback_data: "set_lang_ua" },
            { text: "Русский", callback_data: "set_lang_ru" },
          ],
        ],
      });
      return { ok: true };
    }

    // З. Кнопка "🔕 Отписаться" — отписываем и присылаем кнопку "▶️ Возобновить"
    if (data === "stop_sub") {
      await subRef.set(
        { active: false, updatedAt: FieldValue.serverTimestamp() },
        { merge: true },
      );
      await sendTelegramMessage(
        chatId,
        L.unsubscribed,
        buildResumeKeyboard(userLang),
      );
      return { ok: true };
    }

    // И. Кнопка "▶️ Возобновить подписку" — возвращаем рассылку и график
    if (data === "resume_sub") {
      if (messageId) {
        await editTelegramReplyMarkup(chatId, messageId).catch(() => {});
      }

      const savedGroups: string[] = Array.isArray(docData.groupIds)
        ? docData.groupIds
        : [];
      const schedule = await fetchOdesaSchedule();
      const summary = formatScheduleMessage(schedule, savedGroups, userLang);
      const sig = buildSignature(schedule, savedGroups);

      await subRef.set(
        {
          active: true,
          ...(sig ? { lastSentSignature: sig } : {}),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );

      const welcome = [
        L.welcomeTitle,
        savedGroups.length > 0 ? L.subGroups(savedGroups.join(", ")) : L.subAll,
        "",
        summary,
      ].join("\n");

      await sendTelegramMessage(
        chatId,
        welcome,
        buildScheduleKeyboard(userLang),
      );
      return { ok: true };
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

  // 1. Команда /start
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

    await sendTelegramMessage(chatId, welcome, buildScheduleKeyboard(userLang));
    if (sig) {
      await subRef.set({ lastSentSignature: sig }, { merge: true });
    }
    return { ok: true };
  }

  const docSnap = await subRef.get();
  const docData = docSnap.data() || {};
  const userLang: BotLang = VALID_LANGS.has(docData.lang) ? docData.lang : "ua";
  const L = getBotTexts(userLang);

  // 2. Интерактивный выбор групп /groups
  if (text.startsWith("/groups") || text.startsWith("/group")) {
    const savedGroups: string[] = Array.isArray(docData.groupIds)
      ? docData.groupIds
      : [];
    await sendTelegramMessage(
      chatId,
      L.chooseGroups,
      buildGroupsKeyboard(savedGroups, userLang),
    );
    return { ok: true };
  }

  // 3. Смена языка /lang (в том же порядке EN | UA | RU)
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
          { text: "English", callback_data: "set_lang_en" },
          { text: "Українська", callback_data: "set_lang_ua" },
          { text: "Русский", callback_data: "set_lang_ru" },
        ],
      ],
    });
    return { ok: true };
  }

  // 4. Отписка /stop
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
    return { ok: true };
  }

  // 5. Запрос графика вручную /status
  if (text === "/status") {
    const savedGroups: string[] = docData.groupIds || [];
    const schedule = await fetchOdesaSchedule();
    await sendTelegramMessage(
      chatId,
      formatScheduleMessage(schedule, savedGroups, userLang),
      buildScheduleKeyboard(userLang),
    );
    return { ok: true };
  }

  // 6. Ввод одной или нескольких групп текстом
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
      buildScheduleKeyboard(userLang),
    );
    return { ok: true };
  }

  await sendTelegramMessage(chatId, L.helpPrompt);
  return { ok: true };
});
