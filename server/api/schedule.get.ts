import { fetchRegionSchedule, type ScheduleResponse } from "../utils/providers";
import { normalizeRegion, type RegionId } from "../../shared/utils/regions";

export interface CachedScheduleResponse extends ScheduleResponse {
  isStale?: boolean;
}

interface CacheEntry {
  data: CachedScheduleResponse;
  expiresAt: number;
}

const regionCache = new Map<RegionId, CacheEntry>();

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const region = normalizeRegion(query.region);
  const forceFresh = query.fresh === "1";

  const cached = regionCache.get(region);

  if (!forceFresh && cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const result = await fetchRegionSchedule(region);

  if (result.source === "live") {
    const freshEntry: CachedScheduleResponse = {
      ...result,
      isStale: Boolean(result.isStale),
    };
    regionCache.set(region, {
      data: freshEntry,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });
    return freshEntry;
  }

  if (cached) {
    return {
      ...cached.data,
      isStale: true,
    };
  }

  return result;
});
