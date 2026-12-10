import { LINE_NAME, type LineGroup } from "../data/stations";
import type { Departure, Notice } from "./sl";

export type DisruptionKind = "cancelled" | "delay" | "notice";

export interface Disruption {
  id: string;
  kind: DisruptionKind;
  text: string;
}

// A train counts as delayed when it leaves at least this much after its timetable.
const DELAY_MIN = 3;
// Only look at the next half hour; further out the forecast is just the timetable.
const WINDOW_MS = 30 * 60_000;

const clock = (t: number) =>
  new Date(t).toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Stockholm" });

/**
 * Disruptions worth showing: cancelled trains and delays worked out from the
 * live departures, plus SL messages that are about the train service.
 */
export function findDisruptions(departures: Departure[], notices: Notice[], now: number): Disruption[] {
  const out: Disruption[] = [];
  const soon = departures.filter((d) => d.expected >= now - 60_000 && d.expected <= now + WINDOW_MS);

  const cancelled = soon.filter((d) => d.cancelled);
  if (cancelled.length) {
    const list = cancelled
      .slice(0, 3)
      .map((d) => `${d.line} to ${d.destination} (${clock(d.scheduled)})`)
      .join(", ");
    const more = cancelled.length > 3 ? ` and ${cancelled.length - 3} more` : "";
    out.push({
      id: "cancelled",
      kind: "cancelled",
      text: `Cancelled: ${list}${more}`,
    });
  }

  const worst = new Map<LineGroup, number>();
  for (const d of soon) {
    if (d.cancelled) continue;
    const late = Math.round((d.expected - d.scheduled) / 60_000);
    if (late >= DELAY_MIN) worst.set(d.group, Math.max(worst.get(d.group) ?? 0, late));
  }
  for (const [group, late] of worst) {
    out.push({ id: `delay-${group}`, kind: "delay", text: `${LINE_NAME[group]}: delays of up to ${late} min` });
  }

  for (const n of notices) out.push({ id: `sl-${n.id}`, kind: "notice", text: n.message });
  return out;
}
