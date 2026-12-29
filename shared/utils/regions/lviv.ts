import type { RegionInfo } from "./types";

export const lvivRegion: RegionInfo = {
  id: "lviv",
  providerId: "outage-data-ua",
  file: "lviv.json",
  operatorUrl: "https://loe.lviv.ua",
  enabled: true,
  labels: {
    uk: "Львівська область",
    ru: "Львовская область",
    en: "Lviv Region",
  },
  shortLabels: { uk: "ЛВ", ru: "ЛВ", en: "LV" },
  operatorName: {
    uk: "ПрАТ «Львівобленерго»",
    ru: "ЧАО «Львовоблэнерго»",
    en: "Lvivoblenergo",
  },
};
