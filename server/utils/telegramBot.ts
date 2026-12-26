import type {
  GroupSchedule,
  HourStatus,
  ScheduleResponse,
} from "./dtekSchedule";
import { normalizeRegion } from "../../shared/utils/regions";
import {
  getBotTexts,
  getRegionLabelForBot,
  type BotLang,
} from "./telegramTexts";

export * from "./telegramTexts";
export * from "./telegramKeyboards";

const INDENT_TIME = "\u00A0\u00A0\u00A0\u00A0\u00A0";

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
  if (!token) throw new Error("Нет TELEGRAM_BOT_TOKEN в .env");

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
  const regionId = normalizeRegion(schedule.region);
  const regionLabel = getRegionLabelForBot(regionId, lang);

  const nowKyiv = new Date().toLocaleTimeString("uk-UA", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Kyiv",
  });
  const currentHour = Number(nowKyiv.split(":")[0]);

  const header = `💡 <b>Energy Tracker • ${regionLabel}</b> (${nowKyiv})`;
  const footer = `<i>${L.updatedDtek}: ${schedule.updatedAt}</i>`;

  if (schedule.mode === "emergency") {
    return [
      header,
      "",
      `📅 <b>${L.todayLabel} (${schedule.dateLabel}):</b>`,
      `⚠️ ${L.emergencyTitle}`,
      schedule.attentionText ? `\n${schedule.attentionText}` : "",
      "",
      footer,
    ]
      .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
      .join("\n");
  }

  if (schedule.mode === "no_outages") {
    return [
      header,
      "",
      `📅 <b>${L.todayLabel} (${schedule.dateLabel}):</b>`,
      L.noOutagesToday,
      "",
      footer,
    ].join("\n");
  }

  const formatDayBlock = (
    dayTitle: string,
    dateLabel: string,
    list: GroupSchedule[],
    withCurrentStatus: boolean,
  ) => {
    const groups =
      groupIds.length > 0 ? list.filter((g) => groupIds.includes(g.id)) : list;

    const lines: string[] = [`📅 <b>${dayTitle} (${dateLabel}):</b>`, ""];

    for (const grp of groups) {
      let statusSuffix = "";
      if (withCurrentStatus) {
        const st = grp.hours[currentHour] || "yes";
        const statusText =
          st === "no"
            ? L.statusNo
            : st === "first"
              ? L.statusFirst
              : st === "second"
                ? L.statusSecond
                : L.statusYes;
        statusSuffix = ` — ${statusText}`;
      }

      lines.push(`🏢 <b>${L.groupPrefix} ${grp.id}</b>${statusSuffix}`);

      const intervals = mergeOutageIntervals(grp.hours);
      if (intervals.length > 0) {
        lines.push(...intervals);
      } else {
        lines.push(`${INDENT_TIME}${L.noOutagesGroup}`);
      }
      lines.push("");
    }

    return lines.join("\n").trimEnd();
  };

  const blocks: string[] = [
    header,
    "",
    formatDayBlock(L.todayLabel, schedule.dateLabel, schedule.schedules, true),
  ];

  if (schedule.tomorrow && schedule.tomorrow.schedules.length > 0) {
    blocks.push(
      "",
      formatDayBlock(
        L.tomorrowLabel,
        schedule.tomorrow.dateLabel,
        schedule.tomorrow.schedules,
        false,
      ),
    );
  }

  blocks.push("", footer);

  return blocks.join("\n");
}
