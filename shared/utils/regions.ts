import type { RegionInfo } from "./regions/types";
import { odesaRegion } from "./regions/odesa";
import { kyivRegion } from "./regions/kyiv";
import { kyivOblastRegion } from "./regions/kyiv-region";
import { dniproRegion } from "./regions/dnipro";
import { mykolaivRegion } from "./regions/mykolaiv";

export * from "./regions/types";

export const ALL_REGIONS: RegionInfo[] = [
  odesaRegion,
  mykolaivRegion,
  kyivRegion,
  kyivOblastRegion,
  dniproRegion,
];

export const REGIONS: RegionInfo[] = ALL_REGIONS.filter(
  (r) => r.enabled !== false,
);

export type RegionId = string;

export const DEFAULT_REGION: RegionId = "odesa";

export function normalizeRegion(raw: unknown): RegionId {
  if (typeof raw === "string") {
    const found = REGIONS.find((r) => r.id === raw);
    if (found) return found.id;
  }
  return DEFAULT_REGION;
}

export function getRegionInfo(regionId: unknown): RegionInfo {
  const id = normalizeRegion(regionId);
  return REGIONS.find((r) => r.id === id) || REGIONS[0]!;
}
