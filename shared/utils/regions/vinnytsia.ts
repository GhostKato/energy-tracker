import type { RegionInfo } from "./types";

export const vinnytsiaRegion: RegionInfo = {
  id: "vinnytsia",
  providerId: "svitlo-live",
  fallbackProviders: ["outage-data-ua"],
  file: "vinnytsia.json",
  operatorUrl: "https://voe.com.ua",
  enabled: true,
  labels: {
    uk: "Вінницька область",
    ru: "Винницкая область",
    en: "Vinnytsia Region",
  },
  shortLabels: { uk: "ВН", ru: "ВН", en: "VN" },
  operatorName: {
    uk: "АТ «Вінницяобленерго»",
    ru: "АО «Винницаоблэнерго»",
    en: "Vinnytsiaoblenergo",
  },
};
