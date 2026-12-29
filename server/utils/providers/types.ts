import type { RegionInfo } from "../../../shared/utils/regions";
import type { ScheduleResponse } from "../providers";

export interface ScheduleProvider {
  id: string;
  fetch(region: RegionInfo): Promise<ScheduleResponse>;
}
