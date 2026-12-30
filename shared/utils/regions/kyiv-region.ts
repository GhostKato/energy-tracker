import type { RegionInfo } from "./types";

export const kyivOblastRegion: RegionInfo = {
  id: "kyiv-region",
  providerId: "ua-power-outages-monitor",
  fallbackProviders: ["outage-data-ua"],
  file: "kyiv-region.json",
  operatorUrl: "https://dtek-krem.com.ua",
  enabled: true,
  labels: {
    uk: "Київська область",
    ru: "Киевская область",
    en: "Kyiv Region",
  },
  shortLabels: {
    uk: "КО",
    ru: "КО",
    en: "KR",
  },
  operatorName: {
    uk: "ДТЕК Київські регіональні електромережі",
    ru: "ДТЭК Киевские региональные электросети",
    en: "DTEK Kyiv Regional Grids",
  },
};
