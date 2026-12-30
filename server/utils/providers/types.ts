import type { RegionInfo } from "../../../shared/utils/regions";
import type { ScheduleResponse } from "../providers";

export interface ScheduleProvider {
  id: string;
  fetch(region: RegionInfo): Promise<ScheduleResponse>;
}

export const DEFAULT_FALLBACK_GROUP_IDS = [
  "1.1",
  "1.2",
  "2.1",
  "2.2",
  "3.1",
  "3.2",
  "4.1",
  "4.2",
  "5.1",
  "5.2",
  "6.1",
  "6.2",
];
