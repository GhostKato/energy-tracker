import type { RegionInfo } from "./types";

export const ternopilRegion: RegionInfo = {
  id: "ternopil",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "ua-power-outages-monitor"],
  file: "ternopil.json",
  operatorUrl: "https://toe.com.ua",
  enabled: true,
  labels: {
    uk: "Тернопільська область",
    ru: "Тернопольская область",
    en: "Ternopil Region",
  },
  shortLabels: { uk: "ТР", ru: "ТР", en: "TR" },
  operatorName: {
    uk: "ВАТ «Тернопільобленерго»",
    ru: "ОАО «Тернопольоблэнерго»",
    en: "Ternopiloblenergo",
  },
};
