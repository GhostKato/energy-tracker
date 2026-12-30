import type { RegionInfo } from "./types";

export const kirovohradRegion: RegionInfo = {
  id: "kirovohrad",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data"],
  file: "kirovohrad.json",
  operatorUrl: "https://kiroe.com.ua",
  enabled: true,
  labels: {
    uk: "Кіровоградська область",
    ru: "Кировоградская область",
    en: "Kirovohrad Region",
  },
  shortLabels: { uk: "КР", ru: "КР", en: "KR" },
  operatorName: {
    uk: "ПрАТ «Кіровоградобленерго»",
    ru: "ЧАО «Кировоградоблэнерго»",
    en: "Kirovohradoblenergo",
  },
};
