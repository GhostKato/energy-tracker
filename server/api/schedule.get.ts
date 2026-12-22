import type { ScheduleResponse } from "../utils/dtekSchedule";

export interface CachedScheduleResponse extends ScheduleResponse {
  isStale?: boolean;
}

let lastGoodSchedule: CachedScheduleResponse | null = null;
let cacheExpiresAt = 0;

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const forceFresh = query.fresh === "1";

  if (!forceFresh && lastGoodSchedule && Date.now() < cacheExpiresAt) {
    return lastGoodSchedule;
  }

  const result = await fetchOdesaSchedule();

  if (result.source === "live") {
    lastGoodSchedule = {
      ...result,
      isStale: false,
    };
    cacheExpiresAt = Date.now() + 5 * 60 * 1000;
    return lastGoodSchedule;
  }

  if (lastGoodSchedule) {
    return {
      ...lastGoodSchedule,
      isStale: true,
    };
  }

  return result;
});
