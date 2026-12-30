import type { RegionInfo } from "./types";

export const kharkivRegion: RegionInfo = {
  id: "kharkiv",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "ua-power-outages-monitor"],
  file: "kharkiv.json",
  operatorUrl: "https://www.oblenergo.kharkiv.ua",
  enabled: true,
  labels: {
    uk: "Харківська область",
    ru: "Харьковская область",
    en: "Kharkiv Region",
  },
  shortLabels: { uk: "ХК", ru: "ХК", en: "KH" },
  operatorName: {
    uk: "АТ «Харківобленерго»",
    ru: "АО «Харьковоблэнерго»",
    en: "Kharkivoblenergo",
  },
};
