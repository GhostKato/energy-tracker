import { getRegionInfo, type RegionId } from "../../shared/utils/regions";

export type BotLang = "ua" | "en" | "ru";

export const BOT_TEXTS = {
  ua: {
    locale: "uk-UA",
    todayLabel: "Сьогодні",
    tomorrowLabel: "Завтра",
    emergencyTitle:
      "Діють екстрені відключення — графіки тимчасово не працюють.",
    noOutagesToday: "✅ Відключення за графіком не заплановані.",
    noOutagesGroup: "• Без відключений",
    statusYes: "🟢 <b>Світло є</b>",
    statusNo: "🔴 <b>Світла немає</b>",
    statusFirst: "🟡 <b>Немає перші 30 хв</b>",
    statusSecond: "🟡 <b>Немає другі 30 хв</b>",
    groupPrefix: "Група",
    updatedDtek: "Оновлено ДТЕК",
    welcomeTitle: "👋 Вітаємо в <b>Energy Tracker</b>!",
    subGroups: (g: string) =>
      `Ви підписані на сповіщення для груп: <b>${g}</b>.`,
    subAll: (regionLabel: string) =>
      `Ви підписані на загальне зведення для регіону: <b>${regionLabel}</b>.`,
    unsubscribed:
      "🔕 Ви відписалися від розсилки. Натисніть кнопку нижче або надішліть /start, щоб повернутися.",
    groupsSaved: (g: string) => `✅ Обрані групи збережено: <b>${g}</b>`,
    groupsAllSaved: "✅ Обрано загальне зведення по всіх групах.",
    chooseGroups:
      "🔘 Оберіть одну або кілька груп (натисніть ще раз, щоб зняти вибір):",
    btnDone: "✅ Готово",
    btnClearAll: "🗑 Очистити",
    chooseRegion: "📍 Оберіть ваш регіон ДТЕК:",
    regionChanged: (r: string) => `✅ Регіон змінено на: <b>${r}</b>`,
    helpPrompt:
      "Використовуйте кнопки під повідомленням або команди: /status — графік, /groups — групи, /region — регіон, /lang — мова, /stop — відписатися.",
    updateHeader: "🔔 <b>Оновлення графіка!</b>",
    chooseLang: "🌐 Оберіть мову сповіщень:",
    langChanged: "✅ Мову змінено на українську.",
    btnStatus: "🔄 Статус",
    btnRegion: "📍 Регіон",
    btnGroups: "⚙️ Групи",
    btnUnsubscribe: "🔕 Відписатися",
    btnResume: "▶️ Відновити підписку",
    btnLang: "🌐 Мова",
  },
  en: {
    locale: "en-US",
    todayLabel: "Today",
    tomorrowLabel: "Tomorrow",
    emergencyTitle: "Emergency outages are in effect — schedules are paused.",
    noOutagesToday: "✅ No scheduled power outages.",
    noOutagesGroup: "• No outages",
    statusYes: "🟢 <b>Power is on</b>",
    statusNo: "🔴 <b>No power</b>",
    statusFirst: "🟡 <b>Out first 30 min</b>",
    statusSecond: "🟡 <b>Out second 30 min</b>",
    groupPrefix: "Group",
    updatedDtek: "Updated by DTEK",
    welcomeTitle: "👋 Welcome to <b>Energy Tracker</b>!",
    subGroups: (g: string) =>
      `You are subscribed to alerts for groups: <b>${g}</b>.`,
    subAll: (regionLabel: string) =>
      `You are subscribed to the full summary for: <b>${regionLabel}</b>.`,
    unsubscribed:
      "🔕 You have unsubscribed. Press the button below or send /start to resume.",
    groupsSaved: (g: string) => `✅ Selected groups saved: <b>${g}</b>`,
    groupsAllSaved: "✅ Subscribed to all groups summary.",
    chooseGroups: "🔘 Select one or more groups (tap again to deselect):",
    btnDone: "✅ Done",
    btnClearAll: "🗑 Clear",
    chooseRegion: "📍 Select your DTEK region:",
    regionChanged: (r: string) => `✅ Region changed to: <b>${r}</b>`,
    helpPrompt:
      "Use the buttons below the message or commands: /status — schedule, /groups — queues, /region — region, /lang — language, /stop — unsubscribe.",
    updateHeader: "🔔 <b>Schedule Update!</b>",
    chooseLang: "🌐 Choose notification language:",
    langChanged: "✅ Language changed to English.",
    btnStatus: "🔄 Status",
    btnRegion: "📍 Region",
    btnGroups: "⚙️ Groups",
    btnUnsubscribe: "🔕 Unsubscribe",
    btnResume: "▶️ Resume subscription",
    btnLang: "🌐 Language",
  },
  ru: {
    locale: "ru-RU",
    todayLabel: "Сегодня",
    tomorrowLabel: "Завтра",
    emergencyTitle:
      "Действуют экстренные отключения — графики временно не работают.",
    noOutagesToday: "✅ Отключения по графику не запланированы.",
    noOutagesGroup: "• Без отключений",
    statusYes: "🟢 <b>Свет есть</b>",
    statusNo: "🔴 <b>Света нет</b>",
    statusFirst: "🟡 <b>Нет первые 30 мин</b>",
    statusSecond: "🟡 <b>Нет вторые 30 мин</b>",
    groupPrefix: "Группа",
    updatedDtek: "Обновлено ДТЭК",
    welcomeTitle: "👋 Добро пожаловать в <b>Energy Tracker</b>!",
    subGroups: (g: string) =>
      `Вы подписаны на уведомления для групп: <b>${g}</b>.`,
    subAll: (regionLabel: string) =>
      `Вы подписаны на общую сводку по региону: <b>${regionLabel}</b>.`,
    unsubscribed:
      "🔕 Вы отписались от рассылки. Нажмите кнопку ниже или отправьте /start, чтобы вернуться.",
    groupsSaved: (g: string) => `✅ Выбранные группы сохранены: <b>${g}</b>`,
    groupsAllSaved: "✅ Выбрана общая сводка по всем группам.",
    chooseGroups:
      "🔘 Выберите одну или несколько групп (нажмите ещё раз, чтобы снять выбор):",
    btnDone: "✅ Готово",
    btnClearAll: "🗑 Очистить",
    chooseRegion: "📍 Выберите ваш регион ДТЭК:",
    regionChanged: (r: string) => `✅ Регион изменён на: <b>${r}</b>`,
    helpPrompt:
      "Используйте кнопки под сообщением или команды: /status — график, /groups — группы, /region — регион, /lang — язык, /stop — отписаться.",
    updateHeader: "🔔 <b>Обновление графика!</b>",
    chooseLang: "🌐 Выберите язык уведомлений:",
    langChanged: "✅ Язык изменён на русский.",
    btnStatus: "🔄 Статус",
    btnRegion: "📍 Регион",
    btnGroups: "⚙️ Группы",
    btnUnsubscribe: "🔕 Отписаться",
    btnResume: "▶️ Возобновить подписку",
    btnLang: "🌐 Язык",
  },
} as const;

export function getBotTexts(lang?: string) {
  if (lang === "en" || lang === "ru" || lang === "ua") return BOT_TEXTS[lang];
  return BOT_TEXTS.ua;
}

export function getRegionLabelForBot(
  regionId: RegionId,
  lang: BotLang,
): string {
  const info = getRegionInfo(regionId);
  const key = lang === "ua" ? "uk" : lang;
  return info.labels[key];
}
