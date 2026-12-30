import type { RegionInfo } from "./types";

export const kyivRegion: RegionInfo = {
  id: "kyiv",
  providerId: "outage-data-ua",
  fallbackProviders: ["yasno-api", "svitlo-live"],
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
