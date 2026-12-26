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
    noOutagesGroup: "🟡 Без відключений",
    manyGroupsStats: (total: number, on: number, off: number, half: number) =>
      `📊 У регіоні <b>${total}</b> черг. Зараз: 🟡 <b>${on}</b> зі світлом • 🌑 <b>${off}</b> без світла${half > 0 ? ` • 🟡 <b>${half}</b> частково` : ""}.`,
    manyGroupsTomorrowHint: (total: number) =>
      `📊 Опубліковано графік для всіх <b>${total}</b> черг регіону.`,
    manyGroupsSelectHint:
      "Оберіть вашу чергу кнопкою <b>🏢 Групи</b> або надішліть її номер повідомленням (наприклад: <code>42.1</code>).",
    statusYes: "🟡 <b>Світло є</b>",
    statusNo: "🌑 <b>Світла немає</b>",
    statusFirst: "🌓 <b>Немає перші 30 хв</b>",
    statusSecond: "🌗 <b>Немає другі 30 хв</b>",
    groupPrefix: "Група",
    updatedDtek: "🕒 Оновлено ДТЕК",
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
      "🔘 Оберіть одну або кілька груп кнопками нижче (натисніть ще раз, щоб зняти вибір) або просто надішліть їх номери повідомленням (наприклад: <code>4.1 4.2</code>):",
    btnDone: "✅ Готово",
    btnClearAll: "🗑 Очистити",
    chooseRegion: "📍 Оберіть ваш регіон ДТЕК:",
    regionChanged: (r: string) => `✅ Регіон змінено на: <b>${r}</b>`,
    helpPrompt:
      "Використовуйте кнопки під повідомленням або команди: /status — графік, /groups — групи, /region — регіон, /lang — мова, /stop — відписатися.",
    updateHeader: "📢 <b>Оновлення графіка!</b>",
    chooseLang: "🌐 Оберіть мову сповіщень:",
    langChanged: "✅ Мову змінено на українську.",
    btnStatus: "🔄 Статус",
    btnRegion: "📍 Регіон",
    btnGroups: "🏢 Групи",
    btnUnsubscribe: "🔕 Відписатися",
    btnResume: "🔔 Відновити підписку",
    btnLang: "🌐 Мова",
  },
  en: {
    locale: "en-US",
    todayLabel: "Today",
    tomorrowLabel: "Tomorrow",
    emergencyTitle: "Emergency outages are in effect — schedules are paused.",
    noOutagesToday: "✅ No scheduled power outages.",
    noOutagesGroup: "🟡 No outages",
    manyGroupsStats: (total: number, on: number, off: number, half: number) =>
      `📊 Region has <b>${total}</b> queues. Right now: 🟡 <b>${on}</b> with power • 🌑 <b>${off}</b> out${half > 0 ? ` • 🟡 <b>${half}</b> partial` : ""}.`,
    manyGroupsTomorrowHint: (total: number) =>
      `📊 Schedule published for all <b>${total}</b> regional queues.`,
    manyGroupsSelectHint:
      "Select your queue via <b>🏢 Groups</b> or send its number as a message (e.g. <code>42.1</code>).",
    statusYes: "🟡 <b>Power is on</b>",
    statusNo: "🌑 <b>No power</b>",
    statusFirst: "🌓 <b>Out first 30 min</b>",
    statusSecond: "🌗 <b>Out second 30 min</b>",
    groupPrefix: "Group",
    updatedDtek: "🕒 Updated by DTEK",
    welcomeTitle: "👋 Welcome to <b>Energy Tracker</b>!",
    subGroups: (g: string) =>
      `You are subscribed to alerts for groups: <b>${g}</b>.`,
    subAll: (regionLabel: string) =>
      `You are subscribed to the full summary for: <b>${regionLabel}</b>.`,
    unsubscribed:
      "🔕 You have unsubscribed. Press the button below or send /start to resume.",
    groupsSaved: (g: string) => `✅ Selected groups saved: <b>${g}</b>`,
    groupsAllSaved: "✅ Subscribed to all groups summary.",
    chooseGroups:
      "🔘 Select one or more groups using the buttons below (tap again to deselect) or simply send their numbers as a message (e.g. <code>4.1 4.2</code>):",
    btnDone: "✅ Done",
    btnClearAll: "🗑 Clear",
    chooseRegion: "📍 Select your DTEK region:",
    regionChanged: (r: string) => `✅ Region changed to: <b>${r}</b>`,
    helpPrompt:
      "Use the buttons below the message or commands: /status — schedule, /groups — queues, /region — region, /lang — language, /stop — unsubscribe.",
    updateHeader: "📢 <b>Schedule Update!</b>",
    chooseLang: "🌐 Choose notification language:",
    langChanged: "✅ Language changed to English.",
    btnStatus: "🔄 Status",
    btnRegion: "📍 Region",
    btnGroups: "🏢 Groups",
    btnUnsubscribe: "🔕 Unsubscribe",
    btnResume: "🔔 Resume subscription",
    btnLang: "🌐 Language",
  },
  ru: {
    locale: "ru-RU",
    todayLabel: "Сегодня",
    tomorrowLabel: "Завтра",
    emergencyTitle:
      "Действуют экстренные отключения — графики временно не работают.",
    noOutagesToday: "✅ Отключения по графику не запланированы.",
    noOutagesGroup: "🟡 Без отключений",
    manyGroupsStats: (total: number, on: number, off: number, half: number) =>
      `📊 В регионе <b>${total}</b> очередей. Сейчас: 🟡 <b>${on}</b> со светом • 🌑 <b>${off}</b> без света${half > 0 ? ` • 🟡 <b>${half}</b> частично` : ""}.`,
    manyGroupsTomorrowHint: (total: number) =>
      `📊 Опубликован график для всех <b>${total}</b> очередей региона.`,
    manyGroupsSelectHint:
      "Выберите вашу очередь кнопкой <b>🏢 Группы</b> или отправьте её номер сообщением (например: <code>42.1</code>).",
    statusYes: "🟡 <b>Свет есть</b>",
    statusNo: "🌑 <b>Света нет</b>",
    statusFirst: "🌓 <b>Нет первые 30 мин</b>",
    statusSecond: "🌗 <b>Нет вторые 30 мин</b>",
    groupPrefix: "Группа",
    updatedDtek: "🕒 Обновлено ДТЭК",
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
      "🔘 Выберите одну или несколько групп кнопками ниже (нажмите ещё раз, чтобы снять выбор) или просто отправьте их номера сообщением (например: <code>4.1 4.2</code>):",
    btnDone: "✅ Готово",
    btnClearAll: "🗑 Очистить",
    chooseRegion: "📍 Выберите ваш регион ДТЭК:",
    regionChanged: (r: string) => `✅ Регион изменён на: <b>${r}</b>`,
    helpPrompt:
      "Используйте кнопки под сообщением или команды: /status — график, /groups — группы, /region — регион, /lang — язык, /stop — отписаться.",
    updateHeader: "📢 <b>Обновление графика!</b>",
    chooseLang: "🌐 Выберите язык уведомлений:",
    langChanged: "✅ Язык изменён на русский.",
    btnStatus: "🔄 Статус",
    btnRegion: "📍 Регион",
    btnGroups: "🏢 Группы",
    btnUnsubscribe: "🔕 Отписаться",
    btnResume: "🔔 Возобновить подписку",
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
