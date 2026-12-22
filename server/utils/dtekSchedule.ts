export type HourStatus = "yes" | "no" | "first" | "second";

export interface GroupSchedule {
  id: string;
  name: string;
  hours: HourStatus[];
}

export interface ScheduleResponse {
  updatedAt: string;
  source: "live" | "error";
  mode: "scheduled" | "emergency" | "no_outages";
  attentionText: string | null;
  dateLabel: string;
  schedules: GroupSchedule[];
  isStale?: boolean;
}

const GROUP_IDS = [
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

export async function fetchOdesaSchedule(): Promise<ScheduleResponse> {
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
      "odesa.json",
    ].join("/");
    const rawData: any = await $fetch(`https://${host}/${path}`, {
      timeout: 6000,
      parseResponse: JSON.parse,
    });

    const fact = rawData?.fact;
    const attentionText: string | null =
      rawData?.attention?.text?.trim() || null;
    const todayKey = fact?.today;
    const todayGroups = todayKey ? fact?.data?.[todayKey] : null;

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
        updatedAt,
        source: "live",
        mode: attentionText ? "emergency" : "no_outages",
        attentionText,
        dateLabel,
        schedules: GROUP_IDS.map((id) => ({
          id,
          name: `Група ${id}`,
          hours: Array(24).fill("yes"),
        })),
      };
    }

    const parsed: GroupSchedule[] = GROUP_IDS.map((id) => {
      const groupObj = todayGroups[`GPV${id}`] || todayGroups[id] || {};
      const hours: HourStatus[] = Array.from({ length: 24 }, (_, h) => {
        return mapDtekHourStatus(groupObj[String(h + 1)]);
      });

      return {
        id,
        name: `Група ${id}`,
        hours,
      };
    });

    const hasAnyOutage = parsed.some((g) => g.hours.some((h) => h !== "yes"));
    const isEmergency = Boolean(
      attentionText && /екстрені|аварійні|не діють/i.test(attentionText),
    );

    return {
      updatedAt,
      source: "live",
      mode: isEmergency
        ? "emergency"
        : hasAnyOutage
          ? "scheduled"
          : "no_outages",
      attentionText,
      dateLabel,
      schedules: parsed,
    };
  } catch (err) {
    console.warn("[EnergyTracker] Ошибка получения данных ДТЭК:", err);
    return {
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
    };
  }
}
