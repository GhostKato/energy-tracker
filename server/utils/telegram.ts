import type {
  GroupSchedule,
  HourStatus,
  ScheduleResponse,
} from "./dtekSchedule";

export type BotLang = "ua" | "en" | "ru";

const BOT_TEXTS = {
  ua: {
    city: "Одеса",
    footer:
      "Команди: /status — графік зараз, /lang — мова, /stop — відписатися.\nОбрати групи: надішліть номери через пробіл (напр. <code>4.1 4.2</code>).",
    emergencyTitle: "Діють екстрені відключення!",
    noOutages: "На сьогодні відключення за графіком не заплановані.",
    stYes: "🟢 <b>Світло є</b>",
    stNo: "🔴 <b>Світла немає</b>",
    stFirst: "🟡 <b>Немає перші 30 хв</b>",
    stSecond: "🟡 <b>Немає другі 30 хв</b>",
    groupLabel: "Група",
    noOutagesGroup: "• Сьогодні без відключень",
    updatedDtek: "Оновлено ДТЕК",
    welcomeTitle: "👋 Вітаю в <b>EnergyTracker</b>!",
    subGroups: (g: string) =>
      `Ви підписані на сповіщення для груп: <b>${g}</b>.`,
    subAll: "Ви підписані на загальне зведення по Одесі.",
    unsubscribed:
      "🔕 Ви відписалися від розсилки. Щоб повернутися, надішліть /start.",
    groupsSaved: (g: string) => `✅ Обрані групи збережено: <b>${g}</b>`,
    helpPrompt:
      "Надішліть номери ваших груп (наприклад, <code>4.1 4.2</code>), /status для графіка, /lang для зміни мови або /stop для відписки.",
    updateHeader: "🔔 <b>Оновлення графіка!</b>",
    chooseLang:
      "🌐 Оберіть мову сповіщень (напр. <code>/lang en</code>, <code>/lang ua</code>, <code>/lang ru</code>):",
    langChanged: "✅ Мову змінено на українську.",
  },
  en: {
    city: "Odesa",
    footer:
      "Commands: /status — current schedule, /lang — language, /stop — unsubscribe.\nSelect groups: send numbers separated by space (e.g. <code>4.1 4.2</code>).",
    emergencyTitle: "Emergency outages are in effect!",
    noOutages: "No scheduled power outages for today.",
    stYes: "🟢 <b>Power is on</b>",
    stNo: "🔴 <b>No power</b>",
    stFirst: "🟡 <b>Out first 30 min</b>",
    stSecond: "🟡 <b>Out second 30 min</b>",
    groupLabel: "Group",
    noOutagesGroup: "• No outages today",
    updatedDtek: "Updated by DTEK",
    welcomeTitle: "👋 Welcome to <b>EnergyTracker</b>!",
    subGroups: (g: string) =>
      `You are subscribed to alerts for groups: <b>${g}</b>.`,
    subAll: "You are subscribed to the general Odesa summary.",
    unsubscribed:
      "🔕 You have unsubscribed from alerts. Send /start to subscribe again.",
    groupsSaved: (g: string) => `✅ Selected groups saved: <b>${g}</b>`,
    helpPrompt:
      "Send your group numbers (e.g. <code>4.1 4.2</code>), /status for schedule, /lang to change language, or /stop to unsubscribe.",
    updateHeader: "🔔 <b>Schedule Update!</b>",
    chooseLang:
      "🌐 Choose notification language (e.g. <code>/lang en</code>, <code>/lang ua</code>, <code>/lang ru</code>):",
    langChanged: "✅ Language changed to English.",
  },
  ru: {
    city: "Одесса",
    footer:
      "Команды: /status — график сейчас, /lang — язык, /stop — отписаться.\nВыбрать группы: отправьте номера через пробел (напр. <code>4.1 4.2</code>).",
    emergencyTitle: "Действуют экстренные отключения!",
    noOutages: "На сегодня отключения по графику не запланированы.",
    stYes: "🟢 <b>Свет есть</b>",
    stNo: "🔴 <b>Света нет</b>",
    stFirst: "🟡 <b>Нет первые 30 мин</b>",
    stSecond: "🟡 <b>Нет вторые 30 мин</b>",
    groupLabel: "Группа",
    noOutagesGroup: "• Сегодня без отключений",
    updatedDtek: "Обновлено ДТЭК",
    welcomeTitle: "👋 Добро пожаловать в <b>EnergyTracker</b>!",
    subGroups: (g: string) =>
      `Вы подписаны на уведомления для групп: <b>${g}</b>.`,
    subAll: "Вы подписаны на общую сводку по Одессе.",
    unsubscribed:
      "🔕 Вы отписались от рассылки. Чтобы вернуться, отправьте /start.",
    groupsSaved: (g: string) => `✅ Выбранные группы сохранены: <b>${g}</b>`,
    helpPrompt:
      "Отправьте номера ваших групп (например, <code>4.1 4.2</code>), /status для графика, /lang для смены языка или /stop для отписки.",
    updateHeader: "🔔 <b>Обновление графика!</b>",
    chooseLang:
      "🌐 Выберите язык уведомлений (напр. <code>/lang en</code>, <code>/lang ua</code>, <code>/lang ru</code>):",
    langChanged: "✅ Язык изменён на русский.",
  },
} as const;

export function getBotTexts(lang?: string) {
  if (lang === "en" || lang === "ru" || lang === "ua") return BOT_TEXTS[lang];
  return BOT_TEXTS.ua;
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
        `• ${formatMinutes(startSlot * 30)}–${formatMinutes(i * 30)}`,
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
      `⚠️ <b>EnergyTracker • ${L.city} (${nowKyiv})</b>`,
      `<b>${L.emergencyTitle}</b>`,
      schedule.attentionText ? `\n${schedule.attentionText}` : "",
      `\n${L.footer}`,
    ].join("\n");
  }

  if (schedule.mode === "no_outages") {
    return [
      `✅ <b>EnergyTracker • ${L.city} (${nowKyiv})</b>`,
      L.noOutages,
      `\n${L.footer}`,
    ].join("\n");
  }

  const formatStatus = (group: GroupSchedule) => {
    const status = group.hours[currentHour] || "yes";
    if (status === "yes") return L.stYes;
    if (status === "no") return L.stNo;
    if (status === "first") return L.stFirst;
    return L.stSecond;
  };

  if (groupIds.length > 0) {
    const selectedGroups = schedule.schedules.filter((g) =>
      groupIds.includes(g.id),
    );

    if (selectedGroups.length > 0) {
      const blocks = selectedGroups.map((grp) => {
        const merged = mergeOutageIntervals(grp.hours);
        return [
          `💡 <b>${L.groupLabel} ${grp.id}</b> — ${formatStatus(grp)}`,
          merged.length > 0 ? merged.join("\n") : L.noOutagesGroup,
        ].join("\n");
      });

      return [
        `📍 <b>EnergyTracker • ${L.city} (${nowKyiv})</b>`,
        "",
        blocks.join("\n\n"),
        `\n<i>${L.updatedDtek}: ${schedule.updatedAt}</i>`,
        `\n${L.footer}`,
      ].join("\n");
    }
  }

  const lines = schedule.schedules.map(
    (g) => `<b>${g.id}:</b> ${formatStatus(g)}`,
  );
  return [
    `💡 <b>EnergyTracker • ${L.city} (${nowKyiv})</b>`,
    ...lines,
    `\n<i>${L.updatedDtek}: ${schedule.updatedAt}</i>`,
    `\n${L.footer}`,
  ].join("\n");
}
