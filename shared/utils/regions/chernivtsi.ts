import type { RegionInfo } from "./types";

export const chernivtsiRegion: RegionInfo = {
  id: "chernivtsi",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "svitlo-live"],
  file: "chernivtsi.json",
  operatorUrl: "https://oblenergo.cv.ua",
  enabled: true,
  labels: {
    uk: "Чернівецька область",
    ru: "Черновицкая область",
    en: "Chernivtsi Region",
  },
  shortLabels: { uk: "ЧВ", ru: "ЧВ", en: "CV" },
  operatorName: {
    uk: "АТ «Чернівціобленерго»",
    ru: "АО «Черновцыоблэнерго»",
    en: "Chernivtsioblenergo",
  },
};
