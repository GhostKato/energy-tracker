import { getRegionInfo, type RegionId } from "../../shared/utils/regions";
import { BOT_ICONS } from "./telegramIcons";

export type BotLang = "ua" | "en" | "ru";

export const BOT_TEXTS = {
  ua: {
    locale: "uk-UA",
    todayLabel: "Сьогодні",
    tomorrowLabel: "Завтра",
    emergencyTitle:
      "Діють екстрені відключення — графіки тимчасово не працюють.",
    noOutagesToday: "Відключення за графіком не заплановані.",
    noTodaySchedule: (lastDate: string) =>
      lastDate
        ? `${BOT_ICONS.info} Актуальний графік на сьогодні ще не опубліковано (останні дані були за ${lastDate}).`
        : `${BOT_ICONS.info} Актуальний графік на сьогодні ще не опубліковано.`,

    noOutagesGroup: `${BOT_ICONS.on} Без відключень`,
    manyGroupsStats: (total: number, on: number, off: number, half: number) =>
      `${BOT_ICONS.stats} У регіоні <b>${total}</b> черг. Зараз: ${BOT_ICONS.on} <b>${on}</b> зі світлом • ${BOT_ICONS.off} <b>${off}</b> без світла${half > 0 ? ` • ${BOT_ICONS.on} <b>${half}</b> частково` : ""}.`,
    manyGroupsTomorrowHint: (total: number) =>
      `${BOT_ICONS.stats} Опубліковано графік для всіх <b>${total}</b> черг регіону.`,
    manyGroupsSelectHint: `Оберіть вашу чергу кнопкою <b>${BOT_ICONS.group} Групи</b> або надішліть її номер повідомленням (наприклад: <code>42.1</code>).`,
    statusYes: `${BOT_ICONS.on} <b>Світло є</b>`,
    statusNo: `${BOT_ICONS.off} <b>Світла немає</b>`,
    statusFirst: `${BOT_ICONS.firstHalf} <b>Немає перші 30 хв</b>`,
    statusSecond: `${BOT_ICONS.secondHalf} <b>Немає другі 30 хв</b>`,
    groupPrefix: "Група",
    updatedData: `${BOT_ICONS.updated} Оновлено`,
    welcomeTitle: `${BOT_ICONS.welcome} Вітаємо в <b>Energy Tracker</b>!`,
    subGroups: (g: string) =>
      `Ви підписані на сповіщення для груп: <b>${g}</b>.`,
    subAll: (regionLabel: string) =>
      `Ви підписані на загальне зведення для регіону: <b>${regionLabel}</b>.`,
    unsubscribed: `${BOT_ICONS.unsubscribed} Ви відписалися від розсилки. Натисніть кнопку нижче або надішліть /start, щоб повернутися.`,
    groupsSaved: (g: string) =>
      `${BOT_ICONS.saved} Обрані групи збережено: <b>${g}</b>`,
    groupsAllSaved: `${BOT_ICONS.saved} Обрано загальне зведення по всіх групах.`,
    chooseGroups: `${BOT_ICONS.choose} Оберіть одну або кілька груп кнопками нижче (натисніть ще раз, щоб зняти вибір) або просто надішліть їх номери повідомленням (наприклад: <code>4.1 4.2</code>):`,
    btnDone: `${BOT_ICONS.done} Готово`,
    btnClearAll: `${BOT_ICONS.clear} Очистити`,
    chooseRegion: `${BOT_ICONS.region} Оберіть ваш регіон:`,
    regionChanged: (r: string) =>
      `${BOT_ICONS.saved} Регіон змінено на: <b>${r}</b>`,
    helpPrompt:
      "Використовуйте кнопки під повідомленням або команди: /status — графік, /groups — групи, /region — регіон, /lang — мова, /stop — відписатися.",
    updateHeader: `${BOT_ICONS.update} <b>Оновлення графіка!</b>`,
    chooseLang: `${BOT_ICONS.lang} Оберіть мову сповіщень:`,
    langChanged: `${BOT_ICONS.saved} Мову змінено на українську.`,
    btnStatus: `${BOT_ICONS.status} Статус`,
    btnSite: `${BOT_ICONS.site} Відкрити сайт`,
    btnRegion: `${BOT_ICONS.region} Регіон`,
    btnGroups: `${BOT_ICONS.group} Групи`,
    btnUnsubscribe: `${BOT_ICONS.unsubscribed} Відписатися`,
    btnResume: `${BOT_ICONS.resume} Відновити підписку`,
    btnLang: `${BOT_ICONS.lang} Мова`,
  },
  en: {
    locale: "en-US",
    todayLabel: "Today",
    tomorrowLabel: "Tomorrow",
    emergencyTitle: "Emergency outages are in effect — schedules are paused.",
    noOutagesToday: "No scheduled power outages.",
    noTodaySchedule: (lastDate: string) =>
      lastDate
        ? `${BOT_ICONS.info} Today's schedule has not been published yet (last available data was for ${lastDate}).`
        : `${BOT_ICONS.info} Today's schedule has not been published yet.`,

    noOutagesGroup: `${BOT_ICONS.on} No outages`,
    manyGroupsStats: (total: number, on: number, off: number, half: number) =>
      `${BOT_ICONS.stats} Region has <b>${total}</b> queues. Right now: ${BOT_ICONS.on} <b>${on}</b> with power • ${BOT_ICONS.off} <b>${off}</b> out${half > 0 ? ` • ${BOT_ICONS.on} <b>${half}</b> partial` : ""}.`,
    manyGroupsTomorrowHint: (total: number) =>
      `${BOT_ICONS.stats} Schedule published for all <b>${total}</b> regional queues.`,
    manyGroupsSelectHint: `Select your queue via <b>${BOT_ICONS.group} Groups</b> or send its number as a message (e.g. <code>42.1</code>).`,
    statusYes: `${BOT_ICONS.on} <b>Power is on</b>`,
    statusNo: `${BOT_ICONS.off} <b>No power</b>`,
    statusFirst: `${BOT_ICONS.firstHalf} <b>Out first 30 min</b>`,
    statusSecond: `${BOT_ICONS.secondHalf} <b>Out second 30 min</b>`,
    groupPrefix: "Group",
    updatedData: `${BOT_ICONS.updated} Updated`,
    welcomeTitle: `${BOT_ICONS.welcome} Welcome to <b>Energy Tracker</b>!`,
    subGroups: (g: string) =>
      `You are subscribed to alerts for groups: <b>${g}</b>.`,
    subAll: (regionLabel: string) =>
      `You are subscribed to the full summary for: <b>${regionLabel}</b>.`,
    unsubscribed: `${BOT_ICONS.unsubscribed} You have unsubscribed. Press the button below or send /start to resume.`,
    groupsSaved: (g: string) =>
      `${BOT_ICONS.saved} Selected groups saved: <b>${g}</b>`,
    groupsAllSaved: `${BOT_ICONS.saved} Subscribed to all groups summary.`,
    chooseGroups: `${BOT_ICONS.choose} Select one or more groups using the buttons below (tap again to deselect) or simply send their numbers as a message (e.g. <code>4.1 4.2</code>):`,
    btnDone: `${BOT_ICONS.done} Done`,
    btnClearAll: `${BOT_ICONS.clear} Clear`,
    chooseRegion: `${BOT_ICONS.region} Select your region:`,
    regionChanged: (r: string) =>
      `${BOT_ICONS.saved} Region changed to: <b>${r}</b>`,
    helpPrompt:
      "Use the buttons below the message or commands: /status — schedule, /groups — queues, /region — region, /lang — language, /stop — unsubscribe.",
    updateHeader: `${BOT_ICONS.update} <b>Schedule Update!</b>`,
    chooseLang: `${BOT_ICONS.lang} Choose notification language:`,
    langChanged: `${BOT_ICONS.saved} Language changed to English.`,
    btnStatus: `${BOT_ICONS.status} Status`,
    btnSite: `${BOT_ICONS.site} Open website`,
    btnRegion: `${BOT_ICONS.region} Region`,
    btnGroups: `${BOT_ICONS.group} Groups`,
    btnUnsubscribe: `${BOT_ICONS.unsubscribed} Unsubscribe`,
    btnResume: `${BOT_ICONS.resume} Resume subscription`,
    btnLang: `${BOT_ICONS.lang} Language`,
  },
  ru: {
    locale: "ru-RU",
    todayLabel: "Сегодня",
    tomorrowLabel: "Завтра",
    emergencyTitle:
      "Действуют экстренные отключения — графики временно не работают.",
    noOutagesToday: "Отключения по графику не запланированы.",
    noTodaySchedule: (lastDate: string) =>
      lastDate
        ? `${BOT_ICONS.info} Актуальный график на сегодня ещё не опубликован (последние данные были за ${lastDate}).`
        : `${BOT_ICONS.info} Актуальный график на сегодня ещё не опубликован.`,

    noOutagesGroup: `${BOT_ICONS.on} Без отключений`,
    manyGroupsStats: (total: number, on: number, off: number, half: number) =>
      `${BOT_ICONS.stats} В регионе <b>${total}</b> очередей. Сейчас: ${BOT_ICONS.on} <b>${on}</b> со светом • ${BOT_ICONS.off} <b>${off}</b> без света${half > 0 ? ` • ${BOT_ICONS.on} <b>${half}</b> частично` : ""}.`,
    manyGroupsTomorrowHint: (total: number) =>
      `${BOT_ICONS.stats} Опубликован график для всех <b>${total}</b> очередей региона.`,
    manyGroupsSelectHint: `Выберите вашу очередь кнопкой <b>${BOT_ICONS.group} Группы</b> или отправьте её номер сообщением (например: <code>42.1</code>).`,
    statusYes: `${BOT_ICONS.on} <b>Свет есть</b>`,
    statusNo: `${BOT_ICONS.off} <b>Света нет</b>`,
    statusFirst: `${BOT_ICONS.firstHalf} <b>Нет первые 30 мин</b>`,
    statusSecond: `${BOT_ICONS.secondHalf} <b>Нет вторые 30 мин</b>`,
    groupPrefix: "Группа",
    updatedData: `${BOT_ICONS.updated} Обновлено`,
    welcomeTitle: `${BOT_ICONS.welcome} Добро пожаловать в <b>Energy Tracker</b>!`,
    subGroups: (g: string) =>
      `Вы подписаны на уведомления для групп: <b>${g}</b>.`,
    subAll: (regionLabel: string) =>
      `Вы подписаны на общую сводку по региону: <b>${regionLabel}</b>.`,
    unsubscribed: `${BOT_ICONS.unsubscribed} Вы отписались от рассылки. Нажмите кнопку ниже или отправьте /start, чтобы вернуться.`,
    groupsSaved: (g: string) =>
      `${BOT_ICONS.saved} Выбранные группы сохранены: <b>${g}</b>`,
    groupsAllSaved: `${BOT_ICONS.saved} Выбрана общая сводка по всем группам.`,
    chooseGroups: `${BOT_ICONS.choose} Выберите одну или несколько групп кнопками ниже (нажмите ещё раз, чтобы снять выбор) или просто отправьте их номера сообщением (например: <code>4.1 4.2</code>):`,
    btnDone: `${BOT_ICONS.done} Готово`,
    btnClearAll: `${BOT_ICONS.clear} Очистить`,
    chooseRegion: `${BOT_ICONS.region} Выберите ваш регион:`,
    regionChanged: (r: string) =>
      `${BOT_ICONS.saved} Регион изменён на: <b>${r}</b>`,
    helpPrompt:
      "Используйте кнопки под сообщением или команды: /status — график, /groups — группы, /region — регион, /lang — язык, /stop — отписаться.",
    updateHeader: `${BOT_ICONS.update} <b>Обновление графика!</b>`,
    chooseLang: `${BOT_ICONS.lang} Выберите язык уведомлений:`,
    langChanged: `${BOT_ICONS.saved} Язык изменён на русский.`,
    btnStatus: `${BOT_ICONS.status} Статус`,
    btnSite: `${BOT_ICONS.site} Открыть сайт`,
    btnRegion: `${BOT_ICONS.region} Регион`,
    btnGroups: `${BOT_ICONS.group} Группы`,
    btnUnsubscribe: `${BOT_ICONS.unsubscribed} Отписаться`,
    btnResume: `${BOT_ICONS.resume} Возобновить подписку`,
    btnLang: `${BOT_ICONS.lang} Язык`,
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
