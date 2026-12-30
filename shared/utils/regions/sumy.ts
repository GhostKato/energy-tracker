import type { RegionInfo } from "./types";

export const sumyRegion: RegionInfo = {
  id: "sumy",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "svitlo-live"],
  file: "sumy.json",
  operatorUrl: "https://soe.com.ua",
  enabled: true,
  labels: { uk: "Сумська область", ru: "Сумская область", en: "Sumy Region" },
  shortLabels: { uk: "СМ", ru: "СМ", en: "SM" },
  operatorName: {
    uk: "АТ «Сумиобленерго»",
    ru: "АО «Сумыоблэнерго»",
    en: "Sumyoblenergo",
  },
};
