import type { RegionInfo } from "./types";

export const poltavaRegion: RegionInfo = {
  id: "poltava",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "ua-power-outages-monitor"],
  file: "poltava.json",
  operatorUrl: "https://poe.pl.ua",
  enabled: true,
  labels: {
    uk: "Полтавська область",
    ru: "Полтавская область",
    en: "Poltava Region",
  },
  shortLabels: { uk: "ПЛ", ru: "ПЛ", en: "PL" },
  operatorName: {
    uk: "АТ «Полтаваобленерго»",
    ru: "АО «Полтаваоблэнерго»",
    en: "Poltavaoblenergo",
  },
};
