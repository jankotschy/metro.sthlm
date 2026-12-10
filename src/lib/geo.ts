import { STATIONS, type Station } from "../data/stations";

export interface Coords {
  lat: number;
  lon: number;
  accuracy?: number;
}

/** Great-circle distance in metres. */
export function distanceM(a: Coords, b: Coords): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function nearestStations(pos: Coords, count = 1): { station: Station; distance: number }[] {
  return STATIONS.map((station) => ({ station, distance: distanceM(pos, station) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, count);
}

export function formatDistance(m: number): string {
  if (m < 1000) return `${Math.round(m / 10) * 10} m`;
  return `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;
}
