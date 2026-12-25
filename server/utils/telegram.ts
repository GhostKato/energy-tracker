import type {
  GroupSchedule,
  HourStatus,
  ScheduleResponse,
} from "./dtekSchedule";

export type BotLang = "ua" | "en" | "ru";

const ALL_GROUPS = [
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
];

const INDENT_TIME = "\u00A0\u00A0\u00A0";

const BOT_TEXTS = {
  ua: {
    city: "Одеса",
    todayLabel: "Сьогодні",
    tomorrowLabel: "Завтра",
    emergencyTitle: "Діють екстрені відключення!",
    noOutages: "На сьогодні відключення за графіком не заплановані.",
    stYes: "🟢 <b>Світло є</b>",
    stNo: "🔴 <b>Світла немає</b>",
    stFirst: "🟡 <b>Немає перші 30 хв</b>",
    stSecond: "🟡 <b>Немає другі 30 хв</b>",
    groupLabel: "Група",
    noOutagesGroup: `${INDENT_TIME}• Без відключень`,
    updatedDtek: "Оновлено ДТЕК",
    welcomeTitle: "👋 Вітаю в <b>Energy Tracker</b>!",
    subGroups: (g: string) =>
      `Ви підписані на сповіщення для груп: <b>${g}</b>.`,
    subAll: "Ви підписані на загальне зведення по Одесі.",
    unsubscribed:
      "🔕 Ви відписалися від розсилки. Щоб повернутися, натисніть кнопку нижче або надішліть /start.",
    groupsSaved: (g: string) => `✅ Обрані групи збережено: <b>${g}</b>`,
    groupsAllSaved: "✅ Обрано загальне зведення по всіх групах.",
    chooseGroups:
      "🔘 Оберіть одну або кілька груп (натисніть ще раз, щоб зняти вибір):",
    btnDone: "✅ Готово",
    btnClearAll: "🗑 Очистити",
    btnRefresh: "🔄 Статус",
    btnGroups: "⚙️ Групи",
    btnLang: "🌐 Мова",
    btnStop: "🔕 Відписатися",
    btnResume: "▶️ Відновити підписку",
    helpPrompt:
      "Натисніть /groups для вибору груп кнопками, /status для перегляду графіка, /lang для зміни мови або /stop для відписки.",
    updateHeader: "🔔 <b>Оновлення графіка!</b>",
    chooseLang: "🌐 Оберіть мову сповіщень:",
    langChanged: "✅ Мову змінено на українську.",
  },
  en: {
    city: "Odesa",
    todayLabel: "Today",
    tomorrowLabel: "Tomorrow",
    emergencyTitle: "Emergency outages are in effect!",
    noOutages: "No scheduled power outages for today.",
    stYes: "🟢 <b>Power is on</b>",
    stNo: "🔴 <b>No power</b>",
    stFirst: "🟡 <b>Out first 30 min</b>",
    stSecond: "🟡 <b>Out second 30 min</b>",
    groupLabel: "Group",
    noOutagesGroup: `${INDENT_TIME}• No outages`,
    updatedDtek: "Updated by DTEK",
    welcomeTitle: "👋 Welcome to <b>Energy Tracker</b>!",
    subGroups: (g: string) =>
      `You are subscribed to alerts for groups: <b>${g}</b>.`,
    subAll: "You are subscribed to the general Odesa summary.",
    unsubscribed:
      "🔕 You have unsubscribed from alerts. Tap the button below or send /start to subscribe again.",
    groupsSaved: (g: string) => `✅ Selected groups saved: <b>${g}</b>`,
    groupsAllSaved: "✅ Subscribed to general summary for all groups.",
    chooseGroups: "🔘 Select one or more groups (tap again to deselect):",
    btnDone: "✅ Done",
    btnClearAll: "🗑 Clear",
    btnRefresh: "🔄 Status",
    btnGroups: "⚙️ Groups",
    btnLang: "🌐 Language",
    btnStop: "🔕 Unsubscribe",
    btnResume: "▶️ Resume subscription",
    helpPrompt:
      "Tap /groups to select groups with buttons, /status for schedule, /lang to change language, or /stop to unsubscribe.",
    updateHeader: "🔔 <b>Schedule Update!</b>",
    chooseLang: "🌐 Choose notification language:",
    langChanged: "✅ Language changed to English.",
  },
  ru: {
    city: "Одесса",
    todayLabel: "Сегодня",
    tomorrowLabel: "Завтра",
    emergencyTitle: "Действуют экстренные отключения!",
    noOutages: "На сегодня отключения по графику не запланированы.",
    stYes: "🟢 <b>Свет есть</b>",
    stNo: "🔴 <b>Света нет</b>",
    stFirst: "🟡 <b>Нет первые 30 мин</b>",
    stSecond: "🟡 <b>Нет вторые 30 мин</b>",
    groupLabel: "Группа",
    noOutagesGroup: `${INDENT_TIME}• Без отключений`,
    updatedDtek: "Обновлено ДТЭК",
    welcomeTitle: "👋 Добро пожаловать в <b>Energy Tracker</b>!",
    subGroups: (g: string) =>
      `Вы подписаны на уведомления для групп: <b>${g}</b>.`,
    subAll: "Вы подписаны на общую сводку по Одессе.",
    unsubscribed:
      "🔕 Вы отписались от рассылки. Чтобы вернуться, нажмите кнопку ниже или отправьте /start.",
    groupsSaved: (g: string) => `✅ Выбранные группы сохранены: <b>${g}</b>`,
    groupsAllSaved: "✅ Выбрана общая сводка по всем группам.",
    chooseGroups:
      "🔘 Выберите одну или несколько групп (нажмите ещё раз, чтобы снять выбор):",
    btnDone: "✅ Готово",
    btnClearAll: "🗑 Очистить",
    btnRefresh: "🔄 Статус",
    btnGroups: "⚙️ Группы",
    btnLang: "🌐 Язык",
    btnStop: "🔕 Отписаться",
    btnResume: "▶️ Возобновить подписку",
    helpPrompt:
      "Нажмите /groups для выбора групп кнопками, /status для графика, /lang для смены языка или /stop для отписки.",
    updateHeader: "🔔 <b>Обновление графика!</b>",
    chooseLang: "🌐 Выберите язык уведомлений:",
    langChanged: "✅ Язык изменён на русский.",
  },
} as const;

export function getBotTexts(lang?: string) {
  if (lang === "en" || lang === "ru" || lang === "ua") return BOT_TEXTS[lang];
  return BOT_TEXTS.ua;
}

export function buildGroupsKeyboard(
  selectedGroups: string[],
  lang: BotLang = "ua",
) {
  const L = getBotTexts(lang);
  const rows: Array<Array<{ text: string; callback_data: string }>> = [];

  for (let i = 0; i < ALL_GROUPS.length; i += 4) {
    const chunk = ALL_GROUPS.slice(i, i + 4);
    rows.push(
      chunk.map((grp) => {
        const isSelected = selectedGroups.includes(grp);
        return {
          text: isSelected ? `✅ ${grp}` : grp,
          callback_data: `toggle_grp_${grp}`,
        };
      }),
    );
  }

  rows.push([
    { text: L.btnClearAll, callback_data: "clear_grps" },
    { text: L.btnDone, callback_data: "done_grps" },
  ]);

  return { inline_keyboard: rows };
}

export function buildScheduleKeyboard(lang: BotLang = "ua") {
  const L = getBotTexts(lang);
  return {
    inline_keyboard: [
      [{ text: L.btnRefresh, callback_data: "refresh_status" }],
      [{ text: L.btnGroups, callback_data: "open_groups" }],
      [
        { text: L.btnStop, callback_data: "stop_sub" },
        { text: L.btnLang, callback_data: "open_lang" },
      ],
    ],
  };
}

export function buildResumeKeyboard(lang: BotLang = "ua") {
  const L = getBotTexts(lang);
  return {
    inline_keyboard: [[{ text: L.btnResume, callback_data: "resume_sub" }]],
  };
}

function formatMinutes(totalMinutes: number): string {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mins = String(totalMinutes % 60).padStart(2, "0");
  return `${hours}:${mins}`;
}

function mergeOutageIntervals(hours: HourStatus[]): string[] {
  const halfHours: boolean[] = [];

  for (let h = 0; h < 24; h++) {
    const st = hours[h] || "yes";
    if (st === "no") halfHours.push(true, true);
    else if (st === "first") halfHours.push(true, false);
    else if (st === "second") halfHours.push(false, true);
    else halfHours.push(false, false);
  }

  const intervals: string[] = [];
  let startSlot: number | null = null;

  for (let i = 0; i <= 48; i++) {
    const isOff = i < 48 ? halfHours[i] : false;

    if (isOff && startSlot === null) {
      startSlot = i;
    } else if (!isOff && startSlot !== null) {
      intervals.push(
        `${INDENT_TIME}🕒 ${formatMinutes(startSlot * 30)}–${formatMinutes(i * 30)}`,
      );
      startSlot = null;
    }
  }

  return intervals;
}

export async function sendTelegramMessage(
  chatId: number | string,
  text: string,
  replyMarkup?: Record<string, any>,
) {
  const config = useRuntimeConfig();
  const token = config.telegramBotToken;

  if (!token) {
    throw new Error("Нет TELEGRAM_BOT_TOKEN в .env");
  }

  const host = ["api", "telegram", "org"].join(".");
  const url = `https://${host}/bot${token}/sendMessage`;

  return await $fetch(url, {
    method: "POST",
    body: {
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    },
  });
}

export async function editTelegramMessageText(
  chatId: number | string,
  messageId: number,
  text: string,
  replyMarkup?: Record<string, any>,
) {
  const config = useRuntimeConfig();
  const token = config.telegramBotToken;
  if (!token) return;

  const host = ["api", "telegram", "org"].join(".");
  const url = `https://${host}/bot${token}/editMessageText`;

  return await $fetch(url, {
    method: "POST",
    body: {
      chat_id: chatId,
      message_id: messageId,
      text,
      parse_mode: "HTML",
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    },
  });
}

export async function editTelegramReplyMarkup(
  chatId: number | string,
  messageId: number,
  replyMarkup?: Record<string, any>,
) {
  const config = useRuntimeConfig();
  const token = config.telegramBotToken;
  if (!token) return;

  const host = ["api", "telegram", "org"].join(".");
  const url = `https://${host}/bot${token}/editMessageReplyMarkup`;

  return await $fetch(url, {
    method: "POST",
    body: {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: replyMarkup || { inline_keyboard: [] },
    },
  });
}

export async function answerTelegramCallback(callbackQueryId: string) {
  const config = useRuntimeConfig();
  const token = config.telegramBotToken;
  if (!token) return;

  const host = ["api", "telegram", "org"].join(".");
  const url = `https://${host}/bot${token}/answerCallbackQuery`;

  return await $fetch(url, {
    method: "POST",
    body: { callback_query_id: callbackQueryId },
  });
}

export function formatScheduleMessage(
  schedule: ScheduleResponse,
  groupIds: string[] = [],
  lang: BotLang = "ua",
): string {
  const L = getBotTexts(lang);
  const nowKyiv = new Date().toLocaleTimeString("uk-UA", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Kyiv",
  });
  const currentHour = Number(nowKyiv.split(":")[0]);

  if (schedule.mode === "emergency") {
    return [
      `⚠️ <b>Energy Tracker • ${L.city} (${nowKyiv})</b>`,
      `<b>${L.emergencyTitle}</b>`,
      schedule.attentionText ? `\n${schedule.attentionText}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (schedule.mode === "no_outages") {
    return [
      `✅ <b>Energy Tracker • ${L.city} (${nowKyiv})</b>`,
      L.noOutages,
    ].join("\n");
  }

  const formatStatus = (group: GroupSchedule) => {
    const status = group.hours[currentHour] || "yes";
    if (status === "yes") return L.stYes;
    if (status === "no") return L.stNo;
    if (status === "first") return L.stFirst;
    return L.stSecond;
  };

  const targetIds = groupIds.length > 0 ? groupIds : ALL_GROUPS;

  const selectedToday = schedule.schedules.filter((g) =>
    targetIds.includes(g.id),
  );

  const todayBlocks = selectedToday.map((grp) => {
    const merged = mergeOutageIntervals(grp.hours);
    return [
      `🏢 <b>${L.groupLabel} ${grp.id}</b> — ${formatStatus(grp)}`,
      merged.length > 0 ? merged.join("\n") : L.noOutagesGroup,
    ].join("\n");
  });

  const sections = [
    `💡 <b>Energy Tracker • ${L.city} (${nowKyiv})</b>`,
    `\n📅 <b>${L.todayLabel}${schedule.dateLabel ? ` (${schedule.dateLabel})` : ""}:</b>\n`,
    todayBlocks.join("\n\n"),
  ];

  if (schedule.tomorrow) {
    const selectedTomorrow = schedule.tomorrow.schedules.filter((g) =>
      targetIds.includes(g.id),
    );
    if (selectedTomorrow.length > 0) {
      const tomorrowBlocks = selectedTomorrow.map((grp) => {
        const merged = mergeOutageIntervals(grp.hours);
        return [
          `🏢 <b>${L.groupLabel} ${grp.id}:</b>`,
          merged.length > 0 ? merged.join("\n") : L.noOutagesGroup,
        ].join("\n");
      });

      sections.push(
        `\n📅 <b>${L.tomorrowLabel} (${schedule.tomorrow.dateLabel}):</b>\n`,
        tomorrowBlocks.join("\n\n"),
      );
    }
  }

  sections.push(`\n<i>${L.updatedDtek}: ${schedule.updatedAt}</i>`);

  return sections.join("\n");
}
