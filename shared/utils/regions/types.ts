export type ProviderId =
  | "outage-data-ua"
  | "yasno-api"
  | "oe-outage-data"
  | "ua-power-outages-monitor"
  | (string & {});

export interface RegionInfo {
  id: string;
  providerId: ProviderId;
  fallbackProviders?: ProviderId[];
  file: string;
  operatorUrl: string;
  enabled?: boolean;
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
