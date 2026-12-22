import type {
  GroupSchedule,
  HourStatus,
  ScheduleResponse,
} from "./dtekSchedule";

const FOOTER_COMMANDS =
  "Команди: /status — графік зараз, /stop — відписатися.\nОбрати групи: надішліть номери через пробіл (напр. <code>4.1 4.2</code>).";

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
    },
  });
}

export function formatScheduleMessage(
  schedule: ScheduleResponse,
  groupIds: string[] = [],
): string {
  const nowKyiv = new Date().toLocaleTimeString("uk-UA", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Kyiv",
  });
  const currentHour = Number(nowKyiv.split(":")[0]);

  if (schedule.mode === "emergency") {
    return [
      `⚠️ <b>EnergyTracker • Одеса (${nowKyiv})</b>`,
      `<b>Діють екстрені відключення!</b>`,
      schedule.attentionText ? `\n${schedule.attentionText}` : "",
      `\n${FOOTER_COMMANDS}`,
    ].join("\n");
  }

  if (schedule.mode === "no_outages") {
    return [
      `✅ <b>EnergyTracker • Одеса (${nowKyiv})</b>`,
      `На сьогодні відключення за графіком не заплановані.`,
      `\n${FOOTER_COMMANDS}`,
    ].join("\n");
  }

  const formatStatus = (group: GroupSchedule) => {
    const status = group.hours[currentHour] || "yes";
    if (status === "yes") return "🟢 <b>Світло є</b>";
    if (status === "no") return "🔴 <b>Світла немає</b>";
    if (status === "first") return "🟡 <b>Немає перші 30 хв</b>";
    return "🟡 <b>Немає другі 30 хв</b>";
  };

  // Если выбраны конкретные группы — выводим блок по каждой из них
  if (groupIds.length > 0) {
    const selectedGroups = schedule.schedules.filter((g) =>
      groupIds.includes(g.id),
    );

    if (selectedGroups.length > 0) {
      const blocks = selectedGroups.map((grp) => {
        const merged = mergeOutageIntervals(grp.hours);
        return [
          `💡 <b>Група ${grp.id}</b> — ${formatStatus(grp)}`,
          merged.length > 0 ? merged.join("\n") : "• Сьогодні без відключень",
        ].join("\n");
      });

      return [
        `📍 <b>EnergyTracker • Одеса (${nowKyiv})</b>`,
        "",
        blocks.join("\n\n"),
        `\n<i>Оновлено ДТЕК: ${schedule.updatedAt}</i>`,
        `\n${FOOTER_COMMANDS}`,
      ].join("\n");
    }
  }

  // Общая сводка по всем группам
  const lines = schedule.schedules.map(
    (g) => `<b>${g.id}:</b> ${formatStatus(g)}`,
  );
  return [
    `💡 <b>EnergyTracker • Одеса (${nowKyiv})</b>`,
    ...lines,
    `\n<i>Оновлено ДТЕК: ${schedule.updatedAt}</i>`,
    `\n${FOOTER_COMMANDS}`,
  ].join("\n");
}
