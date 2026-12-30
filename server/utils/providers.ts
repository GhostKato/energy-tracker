import { getRegionInfo, type RegionId } from "../../shared/utils/regions";
import { oeOutageDataProvider } from "./providers/oeOutageData";
import { outageDataUaProvider } from "./providers/outageDataUa";
import { yasnoApiProvider } from "./providers/yasnoApi";
import { uaPowerOutagesMonitorProvider } from "./providers/uaPowerOutagesMonitor";
import {
  DEFAULT_FALLBACK_GROUP_IDS,
  type ScheduleProvider,
} from "./providers/types";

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

const PROVIDERS: Record<string, ScheduleProvider> = {
  "outage-data-ua": outageDataUaProvider,
  "yasno-api": yasnoApiProvider,
  "oe-outage-data": oeOutageDataProvider,
  "ua-power-outages-monitor": uaPowerOutagesMonitorProvider,
};

export async function fetchRegionSchedule(
  regionInput?: unknown,
): Promise<ScheduleResponse> {
  const regionInfo = getRegionInfo(regionInput);
  const chain = [
    regionInfo.providerId,
    ...(regionInfo.fallbackProviders || []),
  ];

  let staleFallback: ScheduleResponse | null = null;
  let lastError: ScheduleResponse | null = null;

  for (const pid of chain) {
    const provider = PROVIDERS[pid];
    if (!provider) {
      console.warn(
        `[Energy Tracker] Провайдер "${pid}" для региона "${regionInfo.id}" не найден`,
      );
      continue;
    }

    const result = await provider.fetch(regionInfo);
    if (result.source === "live" && result.schedules.length > 0) {
      if (!result.isStale) {
        return result;
      }
      if (!staleFallback) {
        staleFallback = result;
      }
      continue;
    }
    lastError = result;
  }

  if (staleFallback) return staleFallback;
  if (lastError) return lastError;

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

export async function fetchOdesaSchedule(): Promise<ScheduleResponse> {
  return fetchRegionSchedule("odesa");
}
