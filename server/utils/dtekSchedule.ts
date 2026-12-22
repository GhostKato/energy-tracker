export type HourStatus = "yes" | "no" | "first" | "second";

export interface GroupSchedule {
  id: string;
  name: string;
  hours: HourStatus[];
}

export interface ScheduleResponse {
  updatedAt: string;
  source: "live" | "fallback";
  dateLabel: string;
  schedules: GroupSchedule[];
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

function getFallbackSchedules(): GroupSchedule[] {
  return GROUP_IDS.map((id, idx) => {
    const base: HourStatus[] = [
      "yes",
      "yes",
      "yes",
      "no",
      "no",
      "no",
      "first",
      "yes",
      "yes",
      "yes",
      "yes",
      "second",
      "no",
      "no",
      "yes",
      "yes",
      "yes",
      "yes",
      "no",
      "no",
      "no",
      "yes",
      "yes",
      "yes",
    ];
    const shift = (idx * 2) % 24;
    const hours = [...base.slice(shift), ...base.slice(0, shift)];
    return {
      id,
      name: `Група ${id}`,
      hours,
    };
  });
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
    const url = `https://${host}/${path}`;

    const rawData: any = await $fetch(url, {
      timeout: 6000,
      parseResponse: JSON.parse,
    });

    const factData = rawData?.fact?.data || rawData?.data;
    if (factData && typeof factData === "object") {
      const timestamps = Object.keys(factData).sort();
      const todayKey = timestamps[0];
      const todayGroups = todayKey ? factData[todayKey] : null;

      if (todayGroups) {
        const parsed: GroupSchedule[] = GROUP_IDS.map((id) => {
          const groupObj = todayGroups[`GPV${id}`] || todayGroups[id] || {};
          const hours: HourStatus[] = Array.from({ length: 24 }, (_, h) => {
            const rawHour = groupObj[String(h + 1)];
            return mapDtekHourStatus(rawHour);
          });

          return {
            id,
            name: `Група ${id}`,
            hours,
          };
        });

        return {
          updatedAt:
            rawData?.fact?.updateFact ||
            rawData?.fact?.update ||
            now.toLocaleTimeString("uk-UA", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "Europe/Kyiv",
            }),
          source: "live",
          dateLabel,
          schedules: parsed,
        };
      }
    }
  } catch (err) {
    console.warn(
      "[EnergyTracker] Ошибка получения живого графика ДТЭК, используем резерв:",
      err,
    );
  }

  return {
    updatedAt: now.toLocaleTimeString("uk-UA", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Kyiv",
    }),
    source: "fallback",
    dateLabel,
    schedules: getFallbackSchedules(),
  };
}
