import type { GroupSchedule, HourStatus, ScheduleResponse } from "./providers";
import { normalizeRegion } from "../../shared/utils/regions";
import { BOT_ICONS } from "./telegramIcons";
import {
  getBotTexts,
  getRegionLabelForBot,
  type BotLang,
} from "./telegramTexts";

const INDENT_TIME = "\u00A0\u00A0\u00A0\u00A0\u00A0";
const MAX_INLINE_GROUPS = 18;
const TELEGRAM_MAX_LENGTH = 4000;

function splitTelegramText(
  text: string,
  maxLen: number = TELEGRAM_MAX_LENGTH,
): string[] {
  if (text.length <= maxLen) return [text];

  const chunks: string[] = [];
  let remaining = text;

  while (remaining.length > maxLen) {
    let splitIdx = remaining.lastIndexOf("\n\n", maxLen);
    if (splitIdx <= 0) {
      splitIdx = remaining.lastIndexOf("\n", maxLen);
    }
    if (splitIdx <= 0) {
      splitIdx = maxLen;
    }

    chunks.push(remaining.slice(0, splitIdx).trim());
    remaining = remaining.slice(splitIdx).trim();
  }

  if (remaining) {
    chunks.push(remaining);
  }

  return chunks;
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
        `${INDENT_TIME}${BOT_ICONS.off} ${formatMinutes(startSlot * 30)}–${formatMinutes(i * 30)}`,
      );
      startSlot = null;
    }
  }

  return intervals;
}

function formatProviderUpdateStamp(schedule: ScheduleResponse): string {
  const raw = (schedule.updatedAt || "").trim();
  const fullMatch = raw.match(/\b\d{2}\.\d{2}\.\d{4}\s+\d{1,2}:\d{2}\b/);
  if (fullMatch) return fullMatch[0];

  const timeMatch = raw.match(/\b\d{1,2}:\d{2}\b/);
  const timeStr = timeMatch ? timeMatch[0] : raw;

  const now = new Date();
  const year = now.toLocaleDateString("uk-UA", {
    year: "numeric",
    timeZone: "Europe/Kyiv",
  });

  const label = (schedule.dateLabel || "").trim();
  const fullDateMatch = label.match(/\b\d{2}\.\d{2}\.\d{4}\b/);
  const shortDateMatch = label.match(/\b\d{2}\.\d{2}\b/);

  const dateStr = fullDateMatch
    ? fullDateMatch[0]
    : shortDateMatch
      ? `${shortDateMatch[0]}.${year}`
      : now.toLocaleDateString("uk-UA", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          timeZone: "Europe/Kyiv",
        });

  return timeStr ? `${dateStr} ${timeStr}` : dateStr;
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

  const chunks = splitTelegramText(text);
  let lastResult: any;

  for (let i = 0; i < chunks.length; i++) {
    const isLast = i === chunks.length - 1;
    lastResult = await $fetch(url, {
      method: "POST",
      body: {
        chat_id: chatId,
        text: chunks[i],
        parse_mode: "HTML",
        ...(isLast && replyMarkup ? { reply_markup: replyMarkup } : {}),
      },
    });
  }

  return lastResult;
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

  const header = `${BOT_ICONS.brand} <b>Energy Tracker • ${regionLabel}</b>`;
  const footer = `<i>${L.updatedData}: ${formatProviderUpdateStamp(schedule)}</i>`;

  const formatDayBlock = (
    dayTitle: string,
    dateLabel: string,
    list: GroupSchedule[],
    withCurrentStatus: boolean,
    isDayNoOutages: boolean = false,
  ) => {
    const lines: string[] = [
      `${BOT_ICONS.date} <b>${dayTitle} (${dateLabel}):</b>`,
      "",
    ];

    if (isDayNoOutages) {
      lines.push(`${BOT_ICONS.noOutages} ${L.noOutagesToday}`);
      return lines.join("\n");
    }

    const groups =
      groupIds.length > 0 ? list.filter((g) => groupIds.includes(g.id)) : list;

    if (groupIds.length === 0 && groups.length > MAX_INLINE_GROUPS) {
      if (withCurrentStatus) {
        let onCount = 0;
        let offCount = 0;
        let halfCount = 0;
        for (const grp of groups) {
          const st = grp.hours[currentHour] || "yes";
          if (st === "yes") onCount++;
          else if (st === "no") offCount++;
          else halfCount++;
        }
        lines.push(
          L.manyGroupsStats(groups.length, onCount, offCount, halfCount),
        );
      } else {
        lines.push(L.manyGroupsTomorrowHint(groups.length));
      }
      lines.push(`${BOT_ICONS.hint} ${L.manyGroupsSelectHint}`);
      return lines.join("\n").trimEnd();
    }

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

      lines.push(
        `${BOT_ICONS.group} <b>${L.groupPrefix} ${grp.id}</b>${statusSuffix}`,
      );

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

  if (schedule.mode === "emergency") {
    const emergencyBlocks: string[] = [
      header,
      "",
      `${BOT_ICONS.date} <b>${L.todayLabel} (${schedule.dateLabel}):</b>`,
      "",
      `${BOT_ICONS.emergency} ${L.emergencyTitle}`,
      schedule.attentionText ? `\n${schedule.attentionText}` : "",
    ];

    if (schedule.tomorrow && schedule.tomorrow.schedules.length > 0) {
      emergencyBlocks.push(
        "",
        formatDayBlock(
          L.tomorrowLabel,
          schedule.tomorrow.dateLabel,
          schedule.tomorrow.schedules,
          false,
          false,
        ),
      );
    }

    emergencyBlocks.push("", footer);

    return emergencyBlocks
      .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
      .join("\n");
  }

  const isTodayNoOutages = schedule.mode === "no_outages";

  const blocks: string[] = [
    header,
    "",
    formatDayBlock(
      L.todayLabel,
      schedule.dateLabel,
      schedule.schedules,
      true,
      isTodayNoOutages,
    ),
  ];

  // Всегда показываем блок "Завтра" отдельно, если расписание на завтра опубликовано
  if (schedule.tomorrow && schedule.tomorrow.schedules.length > 0) {
    blocks.push(
      "",
      formatDayBlock(
        L.tomorrowLabel,
        schedule.tomorrow.dateLabel,
        schedule.tomorrow.schedules,
        false,
        false,
      ),
    );
  }

  blocks.push("", footer);

  return blocks.join("\n");
}
