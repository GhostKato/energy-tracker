import type { RegionInfo } from "../../../shared/utils/regions";
import { formatProviderTimestamp } from "../../../shared/utils/dateFormat";
import type { GroupSchedule, HourStatus, ScheduleResponse } from "../providers";
import type { ScheduleProvider } from "./types";

const YASNO_CONFIG: Record<string, { regionId: number; dsoId: number }> = {
  kyiv: { regionId: 25, dsoId: 902 },
  dnipro: { regionId: 3, dsoId: 301 },
};

function mapYasnoSlots(slots: any[]): HourStatus[] {
  const hours: HourStatus[] = Array(24).fill("yes");
  if (!Array.isArray(slots)) return hours;

  for (const slot of slots) {
    if (slot.type !== "Definite") continue;
    const startMin = Number(slot.start ?? 0);
    const endMin = Number(slot.end ?? 0);

    for (let h = 0; h < 24; h++) {
      const hStart = h * 60;
      const hMid = hStart + 30;
      const hEnd = (h + 1) * 60;

      const firstOff = startMin < hMid && endMin > hStart;
      const secondOff = startMin < hEnd && endMin > hMid;

      if (firstOff && secondOff) hours[h] = "no";
      else if (firstOff) hours[h] = "first";
      else if (secondOff) hours[h] = "second";
    }
  }
  return hours;
}

export const yasnoApiProvider: ScheduleProvider = {
  id: "yasno-api",

  async fetch(regionInfo: RegionInfo): Promise<ScheduleResponse> {
    const cfg = YASNO_CONFIG[regionInfo.id];
    const now = new Date();
    const dateLabel = now.toLocaleDateString("uk-UA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "Europe/Kyiv",
    });

    if (!cfg) {
      return {
        region: regionInfo.id,
        updatedAt: "",
        source: "error",
        mode: "no_outages",
        attentionText: null,
        dateLabel,
        schedules: [],
        tomorrow: null,
      };
    }

    try {
      const host = ["app", "yasno", "ua"].join(".");
      const url = `https://${host}/api/blackout-service/public/shutdowns/regions/${cfg.regionId}/dsos/${cfg.dsoId}/planned-outages`;
      const data: any = await $fetch(url, { timeout: 6000 });

      const groupKeys = Object.keys(data || {}).sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true }),
      );

      const schedules: GroupSchedule[] = groupKeys.map((key) => ({
        id: key,
        name: `Група ${key}`,
        hours: mapYasnoSlots(data[key]?.today?.slots || []),
      }));

      const tomorrowSchedules: GroupSchedule[] = groupKeys.map((key) => ({
        id: key,
        name: `Група ${key}`,
        hours: mapYasnoSlots(data[key]?.tomorrow?.slots || []),
      }));

      const hasTomorrowOutages = tomorrowSchedules.some((g) =>
        g.hours.some((h) => h !== "yes"),
      );
      const firstGroup = data[groupKeys[0] || ""] || {};
      const tomorrowDateRaw = firstGroup?.tomorrow?.date;
      const updatedAt = formatProviderTimestamp(
        firstGroup?.today?.updatedOn ||
          firstGroup?.updatedOn ||
          firstGroup?.updatedAt ||
          "",
      );

      return {
        region: regionInfo.id,
        updatedAt,
        source: schedules.length > 0 ? "live" : "error",
        mode: schedules.some((g) => g.hours.some((h) => h !== "yes"))
          ? "scheduled"
          : "no_outages",
        attentionText: null,
        dateLabel,
        schedules,
        tomorrow: hasTomorrowOutages
          ? {
              dateLabel: tomorrowDateRaw
                ? new Date(tomorrowDateRaw).toLocaleDateString("uk-UA", {
                    day: "2-digit",
                    month: "2-digit",
                    timeZone: "Europe/Kyiv",
                  })
                : dateLabel,
              schedules: tomorrowSchedules,
            }
          : null,
      };
    } catch (err) {
      console.warn(
        `[EnergyTracker:yasno-api] Ошибка для ${regionInfo.id}:`,
        err,
      );
      return {
        region: regionInfo.id,
        updatedAt: "",
        source: "error",
        mode: "no_outages",
        attentionText: null,
        dateLabel,
        schedules: [],
        tomorrow: null,
      };
    }
  },
};
