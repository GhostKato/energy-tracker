import { getRegionInfo, type RegionId } from "../../shared/utils/regions";
import {
  outageDataUaProvider,
  DEFAULT_FALLBACK_GROUP_IDS,
} from "./providers/outageDataUa";
import type { ScheduleProvider } from "./providers/types";

export type HourStatus = "yes" | "no" | "first" | "second" | "inactive";

export interface GroupSchedule {
  id: string;
  name: string;
  hours: HourStatus[];
}

export interface DaySchedule {
  dateLabel: string;
  schedules: GroupSchedule[];
}

export interface ScheduleResponse {
  region: RegionId;
  updatedAt: string;
  source: "live" | "error";
  mode: "scheduled" | "emergency" | "no_outages";
  attentionText: string | null;
  dateLabel: string;
  schedules: GroupSchedule[];
  tomorrow: DaySchedule | null;
  isStale?: boolean;
}

export const FALLBACK_GROUP_IDS = DEFAULT_FALLBACK_GROUP_IDS;

// Единый реестр провайдеров энергосистем (все подключаются на равных правах)
const PROVIDERS: Record<string, ScheduleProvider> = {
  "outage-data-ua": outageDataUaProvider,
};

export async function fetchRegionSchedule(
  regionInput?: unknown,
): Promise<ScheduleResponse> {
  const regionInfo = getRegionInfo(regionInput);
  const provider = PROVIDERS[regionInfo.providerId];

  if (!provider) {
    console.warn(
      `[Energy Tracker] Провайдер "${regionInfo.providerId}" для региона "${regionInfo.id}" не найден`,
    );
    const now = new Date();
    return {
      region: regionInfo.id,
      updatedAt: now.toLocaleTimeString("uk-UA", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Kyiv",
      }),
      source: "error",
      mode: "no_outages",
      attentionText: null,
      dateLabel: now.toLocaleDateString("uk-UA", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Europe/Kyiv",
      }),
      schedules: [],
      tomorrow: null,
    };
  }

  return await provider.fetch(regionInfo);
}

export async function fetchOdesaSchedule(): Promise<ScheduleResponse> {
  return fetchRegionSchedule("odesa");
}
