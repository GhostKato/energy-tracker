import type { RegionInfo } from "./types";

export const rivneRegion: RegionInfo = {
  id: "rivne",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "ua-power-outages-monitor"],
  file: "rivne.json",
  operatorUrl: "https://vsei.ua",
  enabled: true,
  labels: {
    uk: "Рівненська область",
    ru: "Ровенская область",
    en: "Rivne Region",
  },
  shortLabels: { uk: "РВ", ru: "РВ", en: "RV" },
  operatorName: {
    uk: "ПрАТ «Рівнеобленерго»",
    ru: "ЧАО «Ровнооблэнерго»",
    en: "Rivneoblenergo",
  },
};
