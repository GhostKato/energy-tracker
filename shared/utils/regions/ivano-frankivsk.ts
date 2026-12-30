import type { RegionInfo } from "./types";

export const ivanoFrankivskRegion: RegionInfo = {
  id: "ivano-frankivsk",
  providerId: "outage-data-ua",
  fallbackProviders: ["oe-outage-data", "ua-power-outages-monitor"],
  file: "ivano-frankivsk.json",
  operatorUrl: "https://oe.if.ua",
  enabled: true,
  labels: {
    uk: "Івано-Франківська область",
    ru: "Ивано-Франковская область",
    en: "Ivano-Frankivsk Region",
  },
  shortLabels: { uk: "ІФ", ru: "ИФ", en: "IF" },
  operatorName: {
    uk: "АТ «Прикарпаттяобленерго»",
    ru: "АО «Прикарпатьеоблэнерго»",
    en: "Prykarpattiaoblenergo",
  },
};
