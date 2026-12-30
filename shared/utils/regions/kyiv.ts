import type { RegionInfo } from "./types";

export const kyivRegion: RegionInfo = {
  id: "kyiv",
  providerId: "ua-power-outages-monitor",
  fallbackProviders: ["yasno-api", "outage-data-ua"],
  file: "kyiv.json",
  operatorUrl: "https://dtek-kem.com.ua",
  enabled: true,
  labels: {
    uk: "Київ",
    ru: "Киев",
    en: "Kyiv",
  },
  shortLabels: {
    uk: "КВ",
    ru: "КВ",
    en: "KV",
  },
  operatorName: {
    uk: "ДТЕК Київські електромережі",
    ru: "ДТЭК Киевские электросети",
    en: "DTEK Kyiv Grids",
  },
};
