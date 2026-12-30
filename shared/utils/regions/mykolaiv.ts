import type { RegionInfo } from "./types";

export const mykolaivRegion: RegionInfo = {
  id: "mykolaiv",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data"],
  file: "mykolaiv.json",
  operatorUrl: "https://energy.mk.ua",
  enabled: true,
  labels: {
    uk: "Миколаївська область",
    ru: "Николаевская область",
    en: "Mykolaiv Region",
  },
  shortLabels: {
    uk: "МК",
    ru: "НК",
    en: "MK",
  },
  operatorName: {
    uk: "АТ «Миколаївобленерго»",
    ru: "АО «Николаевоблэнерго»",
    en: "Mykolaivoblenergo",
  },
};
