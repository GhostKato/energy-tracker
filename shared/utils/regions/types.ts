export type ProviderId = "outage-data-ua" | (string & {});

export interface RegionInfo {
  id: string;
  providerId: ProviderId;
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
