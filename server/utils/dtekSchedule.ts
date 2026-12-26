import { getRegionInfo, type RegionId } from "../../shared/utils/regions";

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

export const FALLBACK_GROUP_IDS = [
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
  return "yes";
}

function parseGroupsMap(groupsObj: Record<string, any>): GroupSchedule[] {
  const rawKeys = Object.keys(groupsObj).filter(
    (key) => groupsObj[key] && typeof groupsObj[key] === "object",
  );

  const normalized = rawKeys
    .map((rawKey) => ({
      rawKey,
      id: rawKey.replace(/^GPV/i, "").trim(),
    }))
    .filter((item) => item.id.length > 0)
    .sort((a, b) =>
      a.id.localeCompare(b.id, undefined, {
        numeric: true,
        sensitivity: "base",
      }),
    );

  return normalized.map(({ rawKey, id }) => {
    const groupObj = groupsObj[rawKey] || {};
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

export async function fetchRegionSchedule(
  regionInput?: unknown,
): Promise<ScheduleResponse> {
  const regionInfo = getRegionInfo(regionInput);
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
    const rawData: any = await $fetch(`https://${host}/${path}`, {
      timeout: 6000,
      parseResponse: JSON.parse,
    });

    const fact = rawData?.fact;
    const attentionText: string | null =
      rawData?.attention?.text?.trim() || null;
    const dataMap = fact?.data || {};
    const todayKey = String(fact?.today || "");
    const todayGroups = todayKey ? dataMap[todayKey] : null;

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
        schedules: FALLBACK_GROUP_IDS.map((id) => ({
          id,
          name: `Група ${id}`,
          hours: Array(24).fill("yes"),
        })),
        tomorrow: null,
      };
    }

    const parsed = parseGroupsMap(todayGroups);

    let tomorrow: DaySchedule | null = null;
    const allKeys = Object.keys(dataMap).sort((a, b) => Number(a) - Number(b));
    const tomorrowKey = allKeys.find((k) => Number(k) > Number(todayKey));
    if (
      tomorrowKey &&
      dataMap[tomorrowKey] &&
      typeof dataMap[tomorrowKey] === "object" &&
      Object.keys(dataMap[tomorrowKey]).length > 0
    ) {
      const tomorrowSchedules = parseGroupsMap(dataMap[tomorrowKey]);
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
      mode: isEmergency
        ? "emergency"
        : hasAnyOutage
          ? "scheduled"
          : "no_outages",
      attentionText,
      dateLabel: todayKey ? formatKeyDate(todayKey) : dateLabel,
      schedules: parsed,
      tomorrow,
    };
  } catch (err) {
    console.warn(
      `[Energy Tracker] Ошибка получения данных ДТЭК (${regionInfo.id}):`,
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
}

export async function fetchOdesaSchedule(): Promise<ScheduleResponse> {
  return fetchRegionSchedule("odesa");
}
