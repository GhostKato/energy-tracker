import type { RegionInfo } from "../../../shared/utils/regions";
import type {
  DaySchedule,
  GroupSchedule,
  HourStatus,
  ScheduleResponse,
} from "../providers";
import {
  DEFAULT_FALLBACK_GROUP_IDS,
  normalizeDtekFactJson,
} from "./outageDataUa";
import type { ScheduleProvider } from "./types";

const SVITLO_CPU_ALIASES: Record<string, string[]> = {
  odesa: ["odeska-oblast", "odesa", "odessa"],
  "kyiv-region": [
    "kiivska-oblast",
    "kyivska-oblast",
    "kyiv-oblast",
    "kyiv-region",
  ],
  kyiv: ["kyiv", "kiev", "misto-kyiv"],
  dnipro: [
    "dnipropetrovska-oblast",
    "dnipropetrovsk-oblast",
    "dnipro",
    "dnepr",
  ],
  vinnytsia: ["vinnytska-oblast", "vinnytsia", "vinnitsa"],
  cherkasy: ["cherkaska-oblast", "cherkasy"],
  chernihiv: ["chernihivska-oblast", "chernihiv"],
  chernivtsi: ["chernivetska-oblast", "chernivtsi"],
  "ivano-frankivsk": ["ivano-frankivska-oblast", "ivano-frankivsk"],
  kharkiv: ["kharkivska-oblast", "kharkiv"],
  khmelnytskyi: ["khmelnytska-oblast", "khmelnytskyi"],
  lviv: ["lvivska-oblast", "lviv"],
  poltava: ["poltavska-oblast", "poltava"],
  rivne: ["rivnenska-oblast", "rivne"],
  sumy: ["sumska-oblast", "sumy"],
  ternopil: ["ternopilska-oblast", "ternopil"],
  zakarpattia: ["zakarpatska-oblast", "zakarpattia"],
  zaporizhzhia: ["zaporizka-oblast", "zaporizhzhia"],
  zhytomyr: ["zhytomyrska-oblast", "zhytomyr"],
};

function isHalfHourOff(val: unknown): boolean {
  return (
    val === 2 || val === 0 || val === false || val === "no" || val === "off"
  );
}

function combineHalfHours(firstHalf: unknown, secondHalf: unknown): HourStatus {
  const off1 = isHalfHourOff(firstHalf);
  const off2 = isHalfHourOff(secondHalf);
  if (off1 && off2) return "no";
  if (off1 && !off2) return "first";
  if (!off1 && off2) return "second";
  return "yes";
}

function formatIsoToShort(isoDate: string): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}` : isoDate;
}

function formatIsoToFull(isoDate: string): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : isoDate;
}

function parseScheduleForIsoDate(
  scheduleMap: Record<string, any>,
  targetIsoDate: string,
): GroupSchedule[] {
  const groupIds = Object.keys(scheduleMap)
    .map((k) => k.replace(/^GPV/i, "").trim())
    .filter((id) => /^\d+(\.\d+)?$/.test(id))
    .sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }),
    );

  return groupIds.map((id) => {
    const rawGroup = scheduleMap[id] || scheduleMap[`GPV${id}`] || {};
    const slots = rawGroup[targetIsoDate] || {};

    const hours: HourStatus[] = Array.from({ length: 24 }, (_, h) => {
      const hh = String(h).padStart(2, "0");
      const val00 = slots[`${hh}:00`];
      const val30 = slots[`${hh}:30`];
      if (val00 !== undefined || val30 !== undefined) {
        return combineHalfHours(val00, val30);
      }
      const hourVal = slots[String(h + 1)] ?? slots[String(h)];
      if (hourVal === "first" || hourVal === "mfirst") return "first";
      if (hourVal === "second" || hourVal === "msecond") return "second";
      return isHalfHourOff(hourVal) ? "no" : "yes";
    });

    return { id, name: `Група ${id}`, hours };
  });
}

function extractRegionsList(root: any): any[] {
  if (!root) return [];
  if (Array.isArray(root)) return root;
  if (Array.isArray(root.regions)) return root.regions;
  if (Array.isArray(root.data)) return root.data;
  if (Array.isArray(root.body)) return root.body;
  if (root.regions && typeof root.regions === "object") {
    return Object.values(root.regions);
  }
  return [];
}

function findRegionNode(root: any, regionId: string): any {
  const aliases = SVITLO_CPU_ALIASES[regionId] || [regionId];
  const list = extractRegionsList(root);

  for (const alias of aliases) {
    const found = list.find(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof item.cpu === "string" &&
        item.cpu.toLowerCase() === alias.toLowerCase(),
    );
    if (found) return found;
  }

  if (root && typeof root === "object") {
    const container = root.regions || root.data || root;
    for (const alias of aliases) {
      if (container[alias]) return container[alias];
    }
  }

  return null;
}

export const svitloLiveProvider: ScheduleProvider = {
  id: "svitlo-live",

  async fetch(regionInfo: RegionInfo): Promise<ScheduleResponse> {
    const now = new Date();
    const dateLabel = now.toLocaleDateString("uk-UA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "Europe/Kyiv",
    });

    const todayIso = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Kyiv",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);

    try {
      const host = ["raw", "githubusercontent", "com"].join(".");
      const path = [
        "chaichuk",
        "UA-power-outages-monitor",
        "main",
        "artifacts",
        "last-message.json",
      ].join("/");
      const cacheBust = Math.floor(Date.now() / 60000);

      const rawData: any = await $fetch(
        `https://${host}/${path}?t=${cacheBust}`,
        {
          timeout: 7000,
          parseResponse: JSON.parse,
        },
      );

      const node = findRegionNode(rawData, regionInfo.id);
      if (!node) {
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

      if (node.fact) {
        return normalizeDtekFactJson(node, regionInfo, now);
      }

      const scheduleMap = node.schedule;
      if (!scheduleMap || typeof scheduleMap !== "object") {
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

      const availableDates = new Set<string>();
      for (const groupVal of Object.values(scheduleMap)) {
        if (groupVal && typeof groupVal === "object") {
          for (const d of Object.keys(groupVal)) {
            if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
              availableDates.add(d);
            }
          }
        }
      }

      const sortedDates = Array.from(availableDates).sort();
      if (sortedDates.length === 0) {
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

      const activeIsoDate = sortedDates.includes(todayIso)
        ? todayIso
        : sortedDates[sortedDates.length - 1]!;

      const isSvitloStale = activeIsoDate < todayIso;
      const schedules = parseScheduleForIsoDate(scheduleMap, activeIsoDate);

      const tomorrowIso = sortedDates.find((d) => d > activeIsoDate);
      let tomorrow: DaySchedule | null = null;
      if (tomorrowIso) {
        const tomorrowList = parseScheduleForIsoDate(scheduleMap, tomorrowIso);
        if (tomorrowList.some((g) => g.hours.some((h) => h !== "yes"))) {
          tomorrow = {
            dateLabel: formatIsoToShort(tomorrowIso),
            schedules: tomorrowList,
          };
        }
      }

      const isEmergency = Boolean(
        node.emergency ||
        node.isEmergency ||
        node.status === "emergency" ||
        /екстрені|аварійні/i.test(String(node.attention || node.message || "")),
      );
      const hasAnyOutage = schedules.some((g) =>
        g.hours.some((h) => h !== "yes"),
      );

      const rawUpdated = String(
        node.updatedAt ||
          node.updated ||
          rawData.updatedAt ||
          rawData.timestamp ||
          "",
      ).trim();

      let updatedAt = rawUpdated;
      if (!updatedAt) {
        updatedAt = now.toLocaleTimeString("uk-UA", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Europe/Kyiv",
        });
      } else if (/^\d{4}-\d{2}-\d{2}T/.test(updatedAt)) {
        const parsedDate = new Date(updatedAt);
        if (!Number.isNaN(parsedDate.getTime())) {
          const dStr = parsedDate.toLocaleDateString("uk-UA", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "Europe/Kyiv",
          });
          const tStr = parsedDate.toLocaleTimeString("uk-UA", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Europe/Kyiv",
          });
          updatedAt = `${dStr} ${tStr}`;
        }
      }

      return {
        region: regionInfo.id,
        updatedAt,
        source: "live",
        mode: isEmergency
          ? "emergency"
          : hasAnyOutage
            ? "scheduled"
            : "no_outages",
        attentionText: node.attention || node.message || null,
        dateLabel: formatIsoToFull(activeIsoDate),
        schedules:
          schedules.length > 0
            ? schedules
            : DEFAULT_FALLBACK_GROUP_IDS.map((id) => ({
                id,
                name: `Група ${id}`,
                hours: Array(24).fill("yes"),
              })),
        tomorrow,
        isStale: isSvitloStale,
      };
    } catch (err) {
      console.warn(
        `[EnergyTracker:svitlo-live] Ошибка для ${regionInfo.id}:`,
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
