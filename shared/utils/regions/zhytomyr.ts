import type { RegionInfo } from "./types";

export const zhytomyrRegion: RegionInfo = {
  id: "zhytomyr",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "ua-power-outages-monitor"],
  file: "zhytomyr.json",
  operatorUrl: "https://ztoe.com.ua",
  enabled: true,
  labels: {
    uk: "Житомирська область",
    ru: "Житомирская область",
    en: "Zhytomyr Region",
  },
  shortLabels: { uk: "ЖТ", ru: "ЖТ", en: "ZT" },
  operatorName: {
    uk: "АТ «Житомиробленерго»",
    ru: "АО «Житомироблэнерго»",
    en: "Zhytomyroblenergo",
  },
};
