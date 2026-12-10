// The departure board, designed after the two most praised transit/travel apps:
//  - Transit: open, glance, close. Big bold "next train" cards with large
//    countdowns, generous spacing and vivid colours on a dark background.
//  - Flighty (Apple Design Award): a real departure board as the model, one
//    line per train, "boringly obvious", and a status line that changes with
//    context (leave now / leave in N min / you'll miss it).
import { ChevronRight, Footprints, Heart, TrainFront } from "lucide-react";
import {
  GROUP_COLOR,
  GROUP_LABEL,
  GROUP_NEON,
  LINE_GROUP,
  groupsFor,
  passesTC,
  type LineGroup,
  type Station,
} from "./data/stations";
import { minutesUntil, type Departure } from "./lib/sl";

// Destinations marked with a heart instead of the T-Centralen icon.
export const FAVORITE_DESTINATIONS = ["Ropsten", "Gärdet"];

// The "Leave in X" line prefers trains to this destination whenever one is coming.
export const PRIORITY_DESTINATION = "Ropsten";

// At these stations, hide trains heading towards the given destination
// (e.g. at Gärdet only show trains into the city, not towards Ropsten).
export const HIDE_TOWARDS: Record<string, string> = { "Gärdet": "Ropsten" };

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Drop departures going towards the hidden destination at this station. */
export function hideTowards(departures: Departure[], stationName: string): Departure[] {
  const target = HIDE_TOWARDS[stationName];
  if (!target) return departures;
  // Everything in the same direction (line colour + direction code) as trains
  // ending at the target goes that way too, even if it terminates earlier.
  const dirs = new Set(
    departures.filter((d) => sameName(d.destination, target)).map((d) => `${d.group}-${d.direction}`),
  );
  return departures.filter((d) => !sameName(d.destination, target) && !dirs.has(`${d.group}-${d.direction}`));
}

const clock = (t: number) =>
  new Date(t).toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Stockholm" });

export function LineBadge({ line, size = 44 }: { line: string; size?: number }) {
  const color = GROUP_COLOR[LINE_GROUP[line]] ?? "#555";
  return (
    <div
      className="flex items-center justify-center font-extrabold text-white shrink-0 tabular-nums leading-none"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        fontSize: size * 0.5,
        backgroundColor: color,
      }}
    >
      {line}
    </div>
  );
}

function DestinationMark({ station, destination }: { station: string; destination: string }) {
  const fav = FAVORITE_DESTINATIONS.some((f) => f.toLowerCase() === destination.toLowerCase());
  if (fav)
    return (
      <span className="h-[18px] w-[18px] bg-white rounded-full flex items-center justify-center shrink-0" title="Favorite">
        <Heart size={11} className="text-red-600 fill-current" />
      </span>
    );
  if (passesTC(station, destination))
    return (
      <span className="h-[18px] w-[18px] bg-white rounded-full flex items-center justify-center shrink-0" title="Passes T-Centralen">
        <span className="text-[#0078BF] font-black text-[11px] leading-none">T</span>
      </span>
    );
  return null;
}

/** Big number with "min" stacked underneath (bigger digits in the same width). */
function BigCountdown({ minutes, color }: { minutes: number; color: string }) {
  if (minutes <= 0) {
    return (
      <div className="text-right leading-none" style={{ color }}>
        <div className="text-[44px] font-extrabold tracking-tight">Now</div>
        <div className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] opacity-80">Boarding</div>
      </div>
    );
  }
  return (
    <div className="text-right leading-none">
      <div key={minutes} className="text-[56px] font-extrabold tracking-tighter tabular-nums motion-safe:animate-tick">
        {minutes}
      </div>
      <div className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/55">min</div>
    </div>
  );
}

export interface DirectionGroup {
  key: string;
  group: LineGroup;
  hero: Departure;
  later: Departure[];
}

/** Minutes needed to reach the platform per line colour (null = unknown). */
export type Need = Partial<Record<LineGroup, number>> | null;
const needFor = (need: Need, d: Departure) => need?.[d.group] ?? null;

/** One card per line colour and direction, showing the next catchable train. */
export function groupByDirection(departures: Departure[], now: number, need: Need): DirectionGroup[] {
  const map = new Map<string, Departure[]>();
  for (const d of departures) {
    if (d.cancelled) continue;
    const k = `${d.group}-${d.direction}`;
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(d);
  }
  const out: DirectionGroup[] = [];
  for (const [key, list] of map) {
    const catchable = list.filter((d) => minutesUntil(d.expected, now) >= (needFor(need, d) ?? 0));
    const pool = catchable.length ? catchable : list;
    out.push({ key, group: pool[0].group, hero: pool[0], later: pool.slice(1, 4) });
  }
  return out.sort((a, b) => a.hero.expected - b.hero.expected);
}

export function NextTrainCard({
  dir,
  now,
  stationName,
}: {
  dir: DirectionGroup;
  now: number;
  stationName: string;
}) {
  const { hero, later } = dir;
  const minutes = minutesUntil(hero.expected, now);
  const neon = GROUP_NEON[dir.group];
  const base = GROUP_COLOR[dir.group];

  return (
    <article
      className="relative overflow-hidden rounded-[28px] p-5 motion-safe:animate-rise"
      style={{
        background: `linear-gradient(145deg, ${base}38 0%, ${base}14 45%, #101010 100%)`,
        boxShadow: `inset 0 0 0 1px ${base}40`,
        viewTransitionName: `card-${dir.key}`,
      } as React.CSSProperties}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em]" style={{ color: neon }}>
            <TrainFront size={14} />
            {GROUP_LABEL[dir.group]} line
            {hero.platform && <span className="text-white/45">· Track {hero.platform}</span>}
          </div>
          <div className="mt-3 flex items-center gap-3 min-w-0">
            <LineBadge line={hero.line} size={40} />
            <h3 className="min-w-0 text-[24px] font-extrabold tracking-tight leading-[1.1] [text-wrap:balance]">
              {hero.destination}
              <span className="inline-flex align-middle ml-2 -mt-1">
                <DestinationMark station={stationName} destination={hero.destination} />
              </span>
            </h3>
          </div>
          {hero.isShort && (
            <span className="mt-3 inline-block rounded-full bg-[#fde502] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-black">
              Kort tåg
            </span>
          )}
        </div>
        <BigCountdown minutes={minutes} color={neon} />
      </div>

      {later.length > 0 && (
        <div className="mt-5 flex items-center gap-2 overflow-hidden">
          <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-white/40 shrink-0">Then</span>
          {later.map((d) => {
            const m = minutesUntil(d.expected, now);
            return (
              <span
                key={d.key}
                className="flex items-center gap-1.5 rounded-full bg-white/[0.08] pl-1 pr-3 py-1 shrink-0"
                title={`${d.line} ${d.destination}`}
              >
                <LineBadge line={d.line} size={22} />
                <span className="text-[15px] font-bold tabular-nums">{m <= 0 ? "Now" : `${m}`}</span>
                {m > 0 && <span className="text-[12px] font-semibold text-white/50">min</span>}
              </span>
            );
          })}
        </div>
      )}
    </article>
  );
}

/** Flighty-style board row: one line per train. */
export function BoardRow({
  dep,
  now,
  stationName,
  need,
}: {
  dep: Departure;
  now: number;
  stationName: string;
  need: Need;
}) {
  const minutes = minutesUntil(dep.expected, now);
  const n = needFor(need, dep);
  const tooSoon = n != null && minutes >= 0 && minutes < n;
  const neon = GROUP_NEON[dep.group];
  return (
    <li
      className={`flex items-center gap-3.5 py-3.5 transition-opacity duration-500 ${
        tooSoon || dep.cancelled ? "opacity-40" : ""
      }`}
      style={{ viewTransitionName: `row-${dep.key.replace(/[^a-zA-Z0-9-]/g, "")}` } as React.CSSProperties}
    >
      <span className="w-12 text-[15px] font-semibold tabular-nums text-white/45 shrink-0">{clock(dep.expected)}</span>
      <LineBadge line={dep.line} size={30} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`text-[17px] font-bold truncate ${dep.cancelled ? "line-through" : ""}`}>{dep.destination}</span>
          <DestinationMark station={stationName} destination={dep.destination} />
        </div>
        <div className="flex items-center gap-2 text-[12px] font-semibold text-white/40">
          {dep.platform && <span>Track {dep.platform}</span>}
          {dep.isShort && <span className="text-[#fde502]">Kort tåg</span>}
          {dep.cancelled && <span className="text-red-400">Cancelled</span>}
          {tooSoon && !dep.cancelled && <span>You won't make it</span>}
        </div>
      </div>
      <span className="text-[20px] font-extrabold tabular-nums shrink-0" style={{ color: minutes <= 0 ? neon : undefined }}>
        {minutes <= 0 ? "Now" : (
          <>
            {minutes}
            <span className="ml-0.5 text-[13px] font-bold text-white/45">min</span>
          </>
        )}
      </span>
    </li>
  );
}

/** Context-aware status line, like Flighty's smart states. Tap for the breakdown. */
export function SmartStatus({
  departures,
  now,
  need,
  onOpen,
}: {
  departures: Departure[];
  now: number;
  need: Need;
  onOpen?: () => void;
}) {
  const live = departures.filter((d) => !d.cancelled && minutesUntil(d.expected, now) >= 0);
  if (live.length === 0) return null;

  let text: React.ReactNode;
  let tone = "#ffffff";
  if (need) {
    const catchable = live.filter((d) => minutesUntil(d.expected, now) >= (needFor(need, d) ?? 0));
    const target = catchable.find((d) => sameName(d.destination, PRIORITY_DESTINATION)) ?? catchable[0];
    if (!target) return null;
    const slack = minutesUntil(target.expected, now) - (needFor(need, target) ?? 0);
    tone = GROUP_NEON[target.group];
    text =
      slack <= 0 ? (
        <>
          <b>Leave now</b> for the {target.line} to {target.destination}
        </>
      ) : (
        <>
          <b>Leave in {slack} min</b> for the {target.line} to {target.destination}
        </>
      );
  } else {
    const next = live.find((d) => sameName(d.destination, PRIORITY_DESTINATION)) ?? live[0];
    const m = minutesUntil(next.expected, now);
    tone = GROUP_NEON[next.group];
    text = (
      <>
        Next train <b>{m <= 0 ? "now" : `in ${m} min`}</b>: {next.line} to {next.destination}
      </>
    );
  }

  return (
    <button
      onClick={onOpen}
      disabled={!onOpen}
      className="w-full text-left flex items-center gap-2.5 rounded-2xl bg-white/[0.06] px-4 py-3 text-[15px] text-white/80 motion-safe:animate-fade-in enabled:active:scale-[0.99] transition-transform"
    >
      <span className="h-7 w-7 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: `${tone}26`, color: tone }}>
        <Footprints size={15} />
      </span>
      <span className="flex-1 min-w-0 [&_b]:font-extrabold [&_b]:text-white">{text}</span>
      {onOpen && <ChevronRight size={18} className="text-white/35 shrink-0" />}
    </button>
  );
}

export function LineTabs({
  station,
  value,
  onChange,
}: {
  station: Station;
  value: LineGroup | null;
  onChange: (g: LineGroup | null) => void;
}) {
  const groups = groupsFor(station);
  if (groups.length < 2) return null;
  const opts: (LineGroup | null)[] = [null, ...groups];
  return (
    <div className="flex gap-1 rounded-full bg-white/[0.06] p-1" role="tablist" aria-label="Filter by line">
      {opts.map((g) => {
        const active = value === g;
        const c = g ? GROUP_NEON[g] : "#fff";
        return (
          <button
            key={g ?? "all"}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(g)}
            className="flex items-center gap-1.5 rounded-full px-3.5 h-8 text-[13px] font-bold transition-colors duration-200"
            style={{ backgroundColor: active ? "rgba(255,255,255,0.14)" : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.55)" }}
          >
            {g && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c }} />}
            {g ? GROUP_LABEL[g] : "All"}
          </button>
        );
      })}
    </div>
  );
}

export function SkeletonBoard() {
  return (
    <div className="space-y-3" aria-hidden>
      {[0, 1].map((i) => (
        <div key={i} className="h-[150px] rounded-[28px] bg-white/[0.05] shimmer" />
      ))}
      <div className="pt-4 space-y-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3.5">
            <div className="h-4 w-12 rounded bg-white/[0.06] shimmer" />
            <div className="h-[30px] w-[30px] rounded-lg bg-white/[0.06] shimmer" />
            <div className="h-4 flex-1 rounded bg-white/[0.06] shimmer" />
            <div className="h-5 w-12 rounded bg-white/[0.06] shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}
