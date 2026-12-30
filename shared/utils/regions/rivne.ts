import type { RegionInfo } from "./types";

export const rivneRegion: RegionInfo = {
  id: "rivne",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "svitlo-live"],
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
