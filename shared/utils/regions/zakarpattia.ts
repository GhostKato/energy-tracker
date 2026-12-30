import type { RegionInfo } from "./types";

export const zakarpattiaRegion: RegionInfo = {
  id: "zakarpattia",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "ua-power-outages-monitor"],
  file: "zakarpattia.json",
  operatorUrl: "https://zakarpat.energy",
  enabled: true,
  labels: {
    uk: "Закарпатська область",
    ru: "Закарпатская область",
    en: "Zakarpattia Region",
  },
  shortLabels: { uk: "ЗК", ru: "ЗК", en: "ZK" },
  operatorName: {
    uk: "ПрАТ «Закарпаттяобленерго»",
    ru: "ЧАО «Закарпатьеоблэнерго»",
    en: "Zakarpattiaoblenergo",
  },
};
