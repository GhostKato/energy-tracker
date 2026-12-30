import type { RegionInfo } from "./types";

export const dniproRegion: RegionInfo = {
  id: "dnipro",
  providerId: "outage-data-ua",
  fallbackProviders: ["yasno-api", "ua-power-outages-monitor"],
  file: "dnipro.json",
  operatorUrl: "https://dtek-dnem.com.ua",
  enabled: true,
  labels: {
    uk: "Дніпропетровська область",
    ru: "Днепропетровская область",
    en: "Dnipropetrovsk Region",
  },
  shortLabels: {
    uk: "ДП",
    ru: "ДП",
    en: "DP",
  },
  operatorName: {
    uk: "ДТЕК Дніпровські електромережі",
    ru: "ДТЭК Днепровские электросети",
    en: "DTEK Dnipro Grids",
  },
};
