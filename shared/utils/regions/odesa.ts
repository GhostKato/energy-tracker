import type { RegionInfo } from "./types";

export const odesaRegion: RegionInfo = {
  id: "odesa",
  providerId: "dtek",
  file: "odesa.json",
  operatorUrl: "https://dtek-oem.com.ua",
  enabled: true,
  labels: {
    uk: "Одеса та область",
    ru: "Одесса и область",
    en: "Odesa & Region",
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
