import type { RegionInfo } from "./types";

export const khmelnytskyiRegion: RegionInfo = {
  id: "khmelnytskyi",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "ua-power-outages-monitor"],
  file: "khmelnytskyi.json",
  operatorUrl: "https://hoe.com.ua",
  enabled: true,
  labels: {
    uk: "Хмельницька область",
    ru: "Хмельницкая область",
    en: "Khmelnytskyi Region",
  },
  shortLabels: { uk: "ХМ", ru: "ХМ", en: "KM" },
  operatorName: {
    uk: "АТ «Хмельницькобленерго»",
    ru: "АО «Хмельницкоблэнерго»",
    en: "Khmelnytskyioblenergo",
  },
};
