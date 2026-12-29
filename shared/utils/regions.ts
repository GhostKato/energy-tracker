import type { RegionInfo } from "./regions/types";
import { odesaRegion } from "./regions/odesa";
import { mykolaivRegion } from "./regions/mykolaiv";
import { kyivRegion } from "./regions/kyiv";
import { kyivOblastRegion } from "./regions/kyiv-region";
import { dniproRegion } from "./regions/dnipro";
import { kharkivRegion } from "./regions/kharkiv";
import { zaporizhzhiaRegion } from "./regions/zaporizhzhia";
import { lvivRegion } from "./regions/lviv";
import { poltavaRegion } from "./regions/poltava";
import { cherkasyRegion } from "./regions/cherkasy";
import { vinnytsiaRegion } from "./regions/vinnytsia";
import { volynRegion } from "./regions/volyn";
import { zhytomyrRegion } from "./regions/zhytomyr";
import { zakarpattiaRegion } from "./regions/zakarpattia";
import { ivanoFrankivskRegion } from "./regions/ivano-frankivsk";
import { kirovohradRegion } from "./regions/kirovohrad";
import { rivneRegion } from "./regions/rivne";
import { sumyRegion } from "./regions/sumy";
import { ternopilRegion } from "./regions/ternopil";
import { khmelnytskyiRegion } from "./regions/khmelnytskyi";
import { chernivtsiRegion } from "./regions/chernivtsi";
import { chernihivRegion } from "./regions/chernihiv";

export * from "./regions/types";

export const ALL_REGIONS: RegionInfo[] = [
  odesaRegion,
  mykolaivRegion,
  vinnytsiaRegion,
  volynRegion,
  dniproRegion,
  zhytomyrRegion,
  zakarpattiaRegion,
  zaporizhzhiaRegion,
  ivanoFrankivskRegion,
  kyivRegion,
  kyivOblastRegion,
  kirovohradRegion,
  lvivRegion,
  poltavaRegion,
  rivneRegion,
  sumyRegion,
  ternopilRegion,
  kharkivRegion,
  khmelnytskyiRegion,
  cherkasyRegion,
  chernivtsiRegion,
  chernihivRegion,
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
