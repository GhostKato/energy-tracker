import type { RegionInfo } from "./types";

export const zaporizhzhiaRegion: RegionInfo = {
  id: "zaporizhzhia",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "svitlo-live"],
  file: "zaporizhzhia.json",
  operatorUrl: "https://zoe.com.ua",
  enabled: true,
  labels: {
    uk: "Запорізька область",
    ru: "Запорожская область",
    en: "Zaporizhzhia Region",
  },
  shortLabels: { uk: "ЗП", ru: "ЗП", en: "ZP" },
  operatorName: {
    uk: "ПАТ «Запоріжжяобленерго»",
    ru: "ПАО «Запорожьеоблэнерго»",
    en: "Zaporizhzhiaoblenergo",
  },
};
