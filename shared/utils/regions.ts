export type RegionId = "odesa" | "kyiv" | "kyiv-region" | "dnipro";

export interface RegionInfo {
  id: RegionId;
  file: string;
  dtekUrl: string;
  labels: {
    uk: string;
    ru: string;
    en: string;
  };
  shortLabels: {
    uk: string;
    ru: string;
    en: string;
  };
  operatorName: {
    uk: string;
    ru: string;
    en: string;
  };
}

export const REGIONS: RegionInfo[] = [
  {
    id: "odesa",
    file: "odesa.json",
    dtekUrl: "https://dtek-oem.com.ua",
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
  },
  {
    id: "kyiv",
    file: "kyiv.json",
    dtekUrl: "https://dtek-kem.com.ua",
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
  },
  {
    id: "kyiv-region",
    file: "kyiv-region.json",
    dtekUrl: "https://dtek-krem.com.ua",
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
  },
  {
    id: "dnipro",
    file: "dnipro.json",
    dtekUrl: "https://dtek-dnem.com.ua",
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
  },
];

export const DEFAULT_REGION: RegionId = "odesa";

export function normalizeRegion(raw: unknown): RegionId {
  if (typeof raw === "string") {
    const found = REGIONS.find((r) => r.id === raw);
    if (found) return found.id;
  }
  return DEFAULT_REGION;
}

export function getRegionInfo(regionId: unknown): RegionInfo {
  const id = normalizeRegion(regionId);
  return REGIONS.find((r) => r.id === id) || REGIONS[0]!;
}
