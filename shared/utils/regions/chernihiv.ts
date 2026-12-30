import type { RegionInfo } from "./types";

export const chernihivRegion: RegionInfo = {
  id: "chernihiv",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "ua-power-outages-monitor"],
  file: "chernihiv.json",
  operatorUrl: "https://chernihivoblenergo.com.ua",
  enabled: true,
  labels: {
    uk: "Чернігівська область",
    ru: "Черниговская область",
    en: "Chernihiv Region",
  },
  shortLabels: { uk: "ЧГ", ru: "ЧГ", en: "CN" },
  operatorName: {
    uk: "АТ «Чернігівобленерго»",
    ru: "АО «Черниговоблэнерго»",
    en: "Chernihivoblenergo",
  },
};
