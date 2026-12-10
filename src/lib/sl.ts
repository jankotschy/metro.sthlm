import { LINE_GROUP, METRO_LINES, type LineGroup } from "../data/stations";

const API_BASE = "https://transport.integration.sl.se/v1";

export interface Departure {
  key: string;
  line: string;
  group: LineGroup;
  destination: string;
  /** Expected departure, epoch ms. */
  expected: number;
  /** Timetabled departure, epoch ms. */
  scheduled: number;
  /** SL's own label, e.g. "Nu", "3 min", "17:42". */
  display: string;
  platform?: string;
  direction: number;
  isShort: boolean;
  cancelled: boolean;
}

// SL attaches all sorts of notices to stations: broken lifts, closed
// entrances, slippery platforms, safety reminders. Only messages about the
// train service itself (delays, cancellations, stops in traffic) are kept.
const DISRUPTION_WORDS = [
  "försen", "försening", "inställ", "trafikstörning", "störning", "stopp i trafiken", "trafikstopp",
  "ingen trafik", "uppehåll", "avbrott", "ersättningsbuss", "ersättningstrafik", "bussar ersätter",
  "begränsad trafik", "glesare", "gles trafik", "färre avgångar", "längre restid", "extra restid",
  "längre väntetid", "signalfel", "spårfel", "växelfel", "elfel", "strömavbrott", "tågfel", "fordonsfel",
  "olycka", "obehöriga i spår", "obehörig person", "person i spår", "polisinsats", "räddningsinsats",
  "brandlarm", "sjukdomsfall", "stannar inte", "passerar utan", "kör inte", "går inte", "enkelspår",
  "vänder vid", "inga tåg",
  "delay", "cancel", "disruption", "no trains", "suspended",
];
const FACILITY_WORDS = [
  "hiss", "rulltrapp", "entré", "entrén", "uppgång", "biljetthall", "toalett", "otrygg", "trygghet",
  "halt", "biljettkontroll", "kontrollant", "spärr", "laddplats",
];

export function isDisruption(text: string): boolean {
  const t = text.toLowerCase();
  if (FACILITY_WORDS.some((w) => t.includes(w))) return false;
  return DISRUPTION_WORDS.some((w) => t.includes(w));
}

export interface Notice {
  id: number;
  message: string;
  importance: number;
}

export interface DepartureBoard {
  siteId: number;
  departures: Departure[];
  notices: Notice[];
  fetchedAt: number;
}

// SL returns local Stockholm wall-clock times without an offset
// ("2026-12-10T16:57:08"). Interpret them in Europe/Stockholm so the
// countdown is right even if the phone is set to another time zone.
const offsetFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Stockholm",
  timeZoneName: "longOffset",
});

function stockholmOffsetMinutes(at: Date): number {
  const part = offsetFmt.formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? "GMT+01:00";
  const m = part.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  if (!m) return 60;
  const sign = m[1] === "-" ? -1 : 1;
  return sign * (parseInt(m[2], 10) * 60 + parseInt(m[3] ?? "0", 10));
}

export function parseStockholmTime(s: string): number {
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return Date.parse(s);
  const [, y, mo, d, h, mi, se] = m.map(Number) as unknown as number[];
  const asUtc = Date.UTC(y, mo - 1, d, h, mi, se || 0);
  const offset = stockholmOffsetMinutes(new Date(asUtc));
  return asUtc - offset * 60000;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function fetchBoard(siteId: number, signal?: AbortSignal): Promise<DepartureBoard> {
  const res = await fetch(`${API_BASE}/sites/${siteId}/departures?transport=METRO&forecast=60`, {
    signal,
    cache: "no-store",
  });
  if (res.status === 429) throw new Error("SL is rate-limiting requests. Trying again shortly.");
  if (!res.ok) throw new Error(`SL returned ${res.status}`);
  const data = await res.json();

  const seen = new Set<string>();
  const departures: Departure[] = [];
  for (const d of data.departures ?? []) {
    const line: string = d.line?.designation;
    if (!METRO_LINES.includes(line)) continue;
    const key = `${d.journey?.id ?? d.scheduled}-${d.stop_point?.id ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const messages: string[] = (d.deviations ?? []).map((x: any) => String(x.message ?? "").toLowerCase());
    departures.push({
      key,
      line,
      group: LINE_GROUP[line],
      destination: d.destination,
      expected: parseStockholmTime(d.expected ?? d.scheduled),
      scheduled: parseStockholmTime(d.scheduled ?? d.expected),
      display: d.display ?? "",
      platform: d.stop_point?.designation,
      direction: d.direction_code,
      isShort: messages.some((m) => m.includes("kort tåg") || m.includes("kortare tåg")),
      cancelled: d.state === "CANCELLED" || d.journey?.state === "CANCELLED",
    });
  }
  departures.sort((a, b) => a.expected - b.expected);

  const notices: Notice[] = [];
  const seenMsg = new Set<string>();
  for (const n of data.stop_deviations ?? []) {
    const lines: any[] = n.scope?.lines ?? [];
    const metro = lines.length === 0 || lines.some((l) => l.transport_mode === "METRO");
    if (!metro || !n.message || seenMsg.has(n.message) || !isDisruption(n.message)) continue;
    seenMsg.add(n.message);
    notices.push({ id: n.id, message: n.message, importance: n.importance_level ?? 0 });
  }
  // Disruption messages attached to single departures (not "Kort tåg")
  for (const d of data.departures ?? []) {
    if (!METRO_LINES.includes(d.line?.designation)) continue;
    for (const x of d.deviations ?? []) {
      const msg = String(x.message ?? "");
      if (!msg || seenMsg.has(msg) || !isDisruption(msg)) continue;
      seenMsg.add(msg);
      notices.push({ id: notices.length + 1_000_000, message: msg, importance: x.importance_level ?? 0 });
    }
  }
  // Most important first
  notices.sort((a, b) => b.importance - a.importance);

  return { siteId, departures, notices, fetchedAt: Date.now() };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export function minutesUntil(expected: number, now: number): number {
  return Math.floor((expected - now) / 60000);
}
