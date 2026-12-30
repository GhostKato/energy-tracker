import type { RegionInfo } from "../../../shared/utils/regions";
import type {
  DaySchedule,
  GroupSchedule,
  HourStatus,
  ScheduleResponse,
} from "../providers";
import type { ScheduleProvider } from "./types";

export const DEFAULT_FALLBACK_GROUP_IDS = [
  "1.1",
  "1.2",
  "2.1",
  "2.2",
  "3.1",
  "3.2",
  "4.1",
  "4.2",
  "5.1",
  "5.2",
  "6.1",
  "6.2",
];

function mapDtekHourStatus(raw: string | undefined): HourStatus {
  if (!raw) return "yes";
  const val = raw.toLowerCase();
  if (val === "no" || val === "maybe") return "no";
  if (val === "first" || val === "mfirst") return "first";
  if (val === "second" || val === "msecond") return "second";
  if (val === "inactive") return "inactive";
  return "yes";
}

function parseGroupsMap(
  groupsObj: Record<string, any>,
  groupIds: string[],
): GroupSchedule[] {
  return groupIds.map((id) => {
    const groupObj = groupsObj[`GPV${id}`] || groupsObj[id] || {};
    const hours: HourStatus[] = Array.from({ length: 24 }, (_, h) =>
      mapDtekHourStatus(groupObj[String(h + 1)]),
    );
    return { id, name: `Група ${id}`, hours };
  });
}

function formatKeyDate(key: string): string {
  const num = Number(key);
  if (!Number.isNaN(num) && num > 1_000_000_000) {
    return new Date(num * 1000).toLocaleDateString("uk-UA", {
      day: "2-digit",
      month: "2-digit",
      timeZone: "Europe/Kyiv",
    });
  }
  return key;
}

function isDateOutdated(todayKey: string, now: Date): boolean {
  const num = Number(todayKey);
  if (Number.isNaN(num) || num <= 1_000_000_000) return false;

  const todayShort = now.toLocaleDateString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "Europe/Kyiv",
  });
  const fileShort = formatKeyDate(todayKey);

  // Если дата в файле не совпадает с сегодняшней и timestamp в прошлом
  return (
    fileShort !== todayShort && num * 1000 < now.getTime() - 24 * 3600 * 1000
  );
}

export function normalizeDtekFactJson(
  rawData: any,
  regionInfo: RegionInfo,
  now: Date,
): ScheduleResponse {
  const dateLabel = now.toLocaleDateString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Kyiv",
  });

  const fact = rawData?.fact;
  const attentionText: string | null = rawData?.attention?.text?.trim() || null;
  const dataMap = fact?.data || {};
  const todayKey = String(fact?.today || "");
  const todayGroups = todayKey ? dataMap[todayKey] : null;
  const stale = todayKey ? isDateOutdated(todayKey, now) : false;

  const updatedAt =
    fact?.updateFact ||
    fact?.update ||
    now.toLocaleTimeString("uk-UA", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Kyiv",
    });

  if (
    !todayGroups ||
    typeof todayGroups !== "object" ||
    Object.keys(todayGroups).length === 0
  ) {
    return {
      region: regionInfo.id,
      updatedAt,
      source: "live",
      mode: attentionText ? "emergency" : "no_outages",
      attentionText,
      dateLabel,
      schedules: DEFAULT_FALLBACK_GROUP_IDS.map((id) => ({
        id,
        name: `Група ${id}`,
        hours: Array(24).fill("yes"),
      })),
      tomorrow: null,
      isStale: stale,
    };
  }

  const detectedIds = Object.keys(todayGroups)
    .map((k) => k.replace(/^GPV/i, ""))
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const groupIds =
    detectedIds.length > 0 ? detectedIds : DEFAULT_FALLBACK_GROUP_IDS;

  const parsed = parseGroupsMap(todayGroups, groupIds);

  let tomorrow: DaySchedule | null = null;
  const allKeys = Object.keys(dataMap).sort((a, b) => Number(a) - Number(b));
  const tomorrowKey = allKeys.find((k) => Number(k) > Number(todayKey));
  if (
    tomorrowKey &&
    dataMap[tomorrowKey] &&
    typeof dataMap[tomorrowKey] === "object" &&
    Object.keys(dataMap[tomorrowKey]).length > 0
  ) {
    const tomorrowSchedules = parseGroupsMap(dataMap[tomorrowKey], groupIds);
    if (tomorrowSchedules.some((g) => g.hours.some((h) => h !== "yes"))) {
      tomorrow = {
        dateLabel: formatKeyDate(tomorrowKey),
        schedules: tomorrowSchedules,
      };
    }
  }

  const hasAnyOutage = parsed.some((g) => g.hours.some((h) => h !== "yes"));
  const isEmergency = Boolean(
    attentionText && /екстрені|аварійні|не діють/i.test(attentionText),
  );

  return {
    region: regionInfo.id,
    updatedAt,
    source: "live",
    mode: isEmergency ? "emergency" : hasAnyOutage ? "scheduled" : "no_outages",
    attentionText,
    dateLabel: todayKey ? formatKeyDate(todayKey) : dateLabel,
    schedules: parsed,
    tomorrow,
    isStale: stale,
  };
}

export const outageDataUaProvider: ScheduleProvider = {
  id: "outage-data-ua",

  async fetch(regionInfo: RegionInfo): Promise<ScheduleResponse> {
    const now = new Date();
    const dateLabel = now.toLocaleDateString("uk-UA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "Europe/Kyiv",
    });

    try {
      const host = ["raw", "githubusercontent", "com"].join(".");
      const path = [
        "uapowerguardkit",
        "outage-data-ua",
        "main",
        "data",
        regionInfo.file,
      ].join("/");
      const cacheBust = Math.floor(Date.now() / 60000);

      const rawData: any = await $fetch(
        `https://${host}/${path}?t=${cacheBust}`,
        {
          timeout: 6000,
          parseResponse: JSON.parse,
        },
      );

      return normalizeDtekFactJson(rawData, regionInfo, now);
    } catch (err) {
      console.warn(
        `[EnergyTracker:outage-data-ua] Ошибка получения данных для ${regionInfo.id}:`,
        err,
      );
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
        dateLabel,
        schedules: [],
        tomorrow: null,
      };
    }
  },
};
