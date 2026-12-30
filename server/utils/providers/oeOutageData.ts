import type { RegionInfo } from "../../../shared/utils/regions";
import type { ScheduleResponse } from "../providers";
import { normalizeDtekFactJson } from "./outageDataUa";
import type { ScheduleProvider } from "./types";

const OE_FILE_MAP: Record<string, string> = {
  cherkasy: "Cherkasyoblenergo.json",
  chernihiv: "Chernihivoblenergo.json",
  chernivtsi: "Chernivtsioblenergo.json",
  "ivano-frankivsk": "Prykarpattiaoblenergo.json",
  kharkiv: "Kharkivoblenergo.json",
  khmelnytskyi: "Khmelnytskoblenergo.json",
  kirovohrad: "Kirovohradoblenergo.json",
  lviv: "Lvivoblenergo.json",
  mykolaiv: "Mykolaivoblenergo.json",
  poltava: "Poltavaoblenergo.json",
  rivne: "Rivneoblenergo.json",
  sumy: "Sumyoblenergo.json",
  ternopil: "Ternopiloblenergo.json",
  volyn: "Volynoblenergo.json",
  zakarpattia: "Zakarpattyaoblenergo.json",
  zaporizhzhia: "Zaporizhzhiaoblenergo.json",
  zhytomyr: "Zhytomyroblenergo.json",
};

export const oeOutageDataProvider: ScheduleProvider = {
  id: "oe-outage-data",

  async fetch(regionInfo: RegionInfo): Promise<ScheduleResponse> {
    const now = new Date();
    const dateLabel = now.toLocaleDateString("uk-UA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "Europe/Kyiv",
    });

    const oeFile = OE_FILE_MAP[regionInfo.id];
    if (!oeFile) {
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
      const host = ["raw", "githubusercontent", "com"].join(".");
      const path = [
        "yaroslav2901",
        "OE_OUTAGE_DATA",
        "main",
        "data",
        oeFile,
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
        `[EnergyTracker:oe-outage-data] Ошибка для ${regionInfo.id}:`,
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
