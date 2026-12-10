import { ACCESS, ENTRANCES } from "../data/access";
import { groupsFor, type LineGroup, type Station } from "../data/stations";
import { distanceM, type Coords } from "./geo";

export type Pace = "relaxed" | "normal" | "brisk";

/** Walking speed in metres per minute. */
export const PACE_SPEED: Record<Pace, number> = { relaxed: 70, normal: 80, brisk: 95 };
export const PACE_LABEL: Record<Pace, string> = { relaxed: "Relaxed", normal: "Normal", brisk: "Brisk" };

// Streets are not straight lines: real walking routes are ~25% longer.
const DETOUR = 1.25;
// Ticket gates, stairs/ramps and walking along the platform (minutes at normal pace).
const BASE_SURFACE = 1.0;
const BASE_PARTIAL = 1.5;
// Escalators plus walking on them gain roughly 20 m of height per minute.
const DEPTH_PER_MIN = 20;
// Closer than this to an entrance counts as already being at the station.
const AT_STATION_M = 25;

export interface WalkEstimate {
  /** Straight-line metres to the nearest entrance (or station centre). */
  toEntranceM: number;
  usedEntrance: boolean;
  /** Street walk, minutes (unrounded). */
  streetMin: number;
  /** Entrance → platform, minutes per line colour (unrounded). */
  stationMin: Partial<Record<LineGroup, number>>;
  /** Personal per-station correction, minutes. */
  adjustMin: number;
  /** Total minutes needed to reach the platform, per line colour (rounded up). */
  needMin: Partial<Record<LineGroup, number>>;
  depth: number | null;
  kind: "underground" | "partial" | "surface";
}

export function nearestEntrance(pos: Coords, station: Station): { distance: number; usedEntrance: boolean } {
  const list = ENTRANCES[station.name];
  if (!list?.length) return { distance: distanceM(pos, station), usedEntrance: false };
  let best = Infinity;
  for (const [lat, lon] of list) best = Math.min(best, distanceM(pos, { lat, lon }));
  return { distance: best, usedEntrance: true };
}

export function stationMinutes(station: Station, group: LineGroup, pace: Pace): number {
  const a = ACCESS[station.name] ?? { kind: "underground", depth: 15 };
  const paceFactor = PACE_SPEED.normal / PACE_SPEED[pace];
  if (a.minutes != null) return a.minutes * (0.5 + 0.5 * paceFactor);
  if (a.kind === "surface") return BASE_SURFACE * paceFactor;
  const depth = a.depthByGroup?.[group] ?? a.depth ?? 15;
  const base = a.kind === "partial" ? BASE_PARTIAL : BASE_SURFACE;
  // Escalator speed doesn't change with pace, but walking on them does a bit
  const vertical = (depth / DEPTH_PER_MIN) * (0.5 + 0.5 * paceFactor);
  return base * paceFactor + vertical;
}

export function estimateWalk(pos: Coords, station: Station, pace: Pace, adjustMin: number): WalkEstimate {
  const { distance, usedEntrance } = nearestEntrance(pos, station);
  const streetMin = distance <= AT_STATION_M ? 0 : (distance * DETOUR) / PACE_SPEED[pace];
  const stationMin: Partial<Record<LineGroup, number>> = {};
  const needMin: Partial<Record<LineGroup, number>> = {};
  for (const g of groupsFor(station)) {
    stationMin[g] = stationMinutes(station, g, pace);
    needMin[g] = Math.max(0, Math.ceil(streetMin + stationMin[g]! + adjustMin));
  }
  const a = ACCESS[station.name];
  return {
    toEntranceM: distance,
    usedEntrance,
    streetMin,
    stationMin,
    adjustMin,
    needMin,
    depth: a?.kind === "surface" ? null : (a?.depth ?? null),
    kind: a?.kind ?? "underground",
  };
}

/** Shortest time to any platform at the station (for headers). */
export function minNeed(est: WalkEstimate): number {
  return Math.min(...Object.values(est.needMin).map((v) => v ?? Infinity));
}
