import type { GroupSchedule, ScheduleResponse } from "./dtekSchedule";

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
  groupId?: string | null,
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
    ].join("\n");
  }

  if (schedule.mode === "no_outages") {
    return [
      `✅ <b>EnergyTracker • Одеса (${nowKyiv})</b>`,
      `На сьогодні відключення за графіком не заплановані.`,
    ].join("\n");
  }

  const formatStatus = (group: GroupSchedule) => {
    const status = group.hours[currentHour] || "yes";
    if (status === "yes") return "🟢 <b>Світло є</b>";
    if (status === "no") return "🔴 <b>Світла немає</b>";
    if (status === "first") return "🟡 <b>Немає перші 30 хв (:00–:30)</b>";
    return "🟡 <b>Немає другі 30 хв (:30–:00)</b>";
  };

  // Если выбрана своя группа — показываем её расписание на день
  if (groupId) {
    const myGroup = schedule.schedules.find((g) => g.id === groupId);
    if (myGroup) {
      const outageHours = myGroup.hours
        .map((st, idx) => {
          if (st === "yes") return null;
          const start = String(idx).padStart(2, "0");
          const end = String(idx + 1).padStart(2, "0");
          const note =
            st === "first"
              ? " (перші 30 хв)"
              : st === "second"
                ? " (другі 30 хв)"
                : "";
          return `• ${start}:00–${end}:00${note}`;
        })
        .filter(Boolean);

      return [
        `⚡ <b>EnergyTracker • Група ${myGroup.id}</b>`,
        `Зараз (${nowKyiv}): ${formatStatus(myGroup)}`,
        "",
        outageHours.length > 0
          ? `<b>Відключення сьогодні:</b>\n${outageHours.join("\n")}`
          : "🟢 Сьогодні без відключень!",
        `\n<i>Оновлено ДТЕК: ${schedule.updatedAt}</i>`,
      ].join("\n");
    }
  }

  // Общая сводка по всем группам
  const lines = schedule.schedules.map(
    (g) => `<b>${g.id}:</b> ${formatStatus(g)}`,
  );
  return [
    `⚡ <b>EnergyTracker • Одеса (${nowKyiv})</b>`,
    ...lines,
    `\n<i>Оновлено ДТЕК: ${schedule.updatedAt}</i>`,
  ].join("\n");
}
