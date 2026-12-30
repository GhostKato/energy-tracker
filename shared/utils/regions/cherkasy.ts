import type { RegionInfo } from "./types";

export const cherkasyRegion: RegionInfo = {
  id: "cherkasy",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "ua-power-outages-monitor"],
  file: "cherkasy.json",
  operatorUrl: "https://cherkasyoblenergo.com",
  enabled: true,
  labels: {
    uk: "Черкаська область",
    ru: "Черкасская область",
    en: "Cherkasy Region",
  },
  shortLabels: { uk: "ЧК", ru: "ЧК", en: "CK" },
  operatorName: {
    uk: "ПАТ «Черкасиобленерго»",
    ru: "ПАО «Черкассыоблэнерго»",
    en: "Cherkasyoblenergo",
  },
};
