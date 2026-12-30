import type { RegionInfo } from "./types";

export const volynRegion: RegionInfo = {
  id: "volyn",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data"],
  file: "volyn.json",
  operatorUrl: "https://energy.volyn.ua",
  enabled: true,
  labels: {
    uk: "Волинська область",
    ru: "Волынская область",
    en: "Volyn Region",
  },
  shortLabels: { uk: "ВЛ", ru: "ВЛ", en: "VL" },
  operatorName: {
    uk: "ПрАТ «Волиньобленерго»",
    ru: "ЧАО «Волыньоблэнерго»",
    en: "Volynoblenergo",
  },
};
