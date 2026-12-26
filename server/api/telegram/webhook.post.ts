import type { ScheduleResponse } from "../../utils/dtekSchedule";
import { handleTelegramCallback } from "../../utils/telegramCallbacks";
import { handleTelegramCommand } from "../../utils/telegramCommands";

export function buildSignature(schedule: ScheduleResponse, groupIds: string[]) {
  if (schedule.source !== "live") return null;
  const filterGroups = (list: ScheduleResponse["schedules"]) =>
    groupIds.length > 0 ? list.filter((g) => groupIds.includes(g.id)) : list;

  return JSON.stringify({
    region: schedule.region,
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

  if (body?.callback_query) {
    await handleTelegramCallback(body.callback_query, db);
    return { ok: true };
  }

  if (body?.message) {
    await handleTelegramCommand(body.message, db);
    return { ok: true };
  }

  return { ok: true };
});
