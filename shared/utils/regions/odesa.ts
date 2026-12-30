import type { RegionInfo } from "./types";

export const odesaRegion: RegionInfo = {
  id: "odesa",
  providerId: "ua-power-outages-monitor",
  fallbackProviders: ["outage-data-ua"],
  file: "odesa.json",
  operatorUrl: "https://dtek-oem.com.ua",
  enabled: true,
  labels: {
    uk: "Одеська область",
    ru: "Одесская область",
    en: "Odesa Region",
  },
  shortLabels: {
    uk: "ОД",
    ru: "ОД",
    en: "OD",
  },
  operatorName: {
    uk: "ДТЕК Одеські електромережі",
    ru: "ДТЭК Одесские электросети",
    en: "DTEK Odesa Grids",
  },
};
