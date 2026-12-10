import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Heart, Info, LocateFixed, Search, Star, X } from "lucide-react";
import {
  GROUP_COLOR,
  GROUP_LABEL,
  LINE_GROUP,
  STATIONS,
  groupsFor,
  passesTC,
  type LineGroup,
  type Station,
} from "./data/stations";
import { minutesUntil, type Departure, type Notice } from "./lib/sl";
import { distanceM, formatDistance, type Coords } from "./lib/geo";

// Destinations marked with a heart instead of the T-Centralen icon.
export const FAVORITE_DESTINATIONS = ["Ropsten", "Gärdet"];

export function LineBadge({ line, size = "lg" }: { line: string; size?: "lg" | "sm" }) {
  const color = GROUP_COLOR[LINE_GROUP[line]] ?? "#555";
  const cls = size === "lg" ? "h-11 w-11 text-2xl rounded-xl" : "h-5 w-5 text-[10px] rounded-md";
  return (
    <div
      className={`${cls} flex items-center justify-center font-bold text-white shrink-0 tabular-nums`}
      style={{ backgroundColor: color, boxShadow: size === "lg" ? `0 4px 14px -4px ${color}aa` : undefined }}
    >
      {line}
    </div>
  );
}

function Countdown({ minutes }: { minutes: number }) {
  if (minutes <= 0) {
    return (
      <span className="flex items-center gap-2 text-[#2fd46f]">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-[#2fd46f] opacity-75 motion-safe:animate-ping" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#2fd46f]" />
        </span>
        Now
      </span>
    );
  }
  return (
    // key forces a small fade each time the number changes
    <span key={minutes} className="motion-safe:animate-tick inline-block">
      {minutes}
      <span className="text-lg font-semibold text-white/60 ml-1">min</span>
    </span>
  );
}

export function DepartureRow({
  dep,
  now,
  stationName,
  walkMin,
}: {
  dep: Departure;
  now: number;
  stationName: string;
  walkMin: number | null;
}) {
  const minutes = minutesUntil(dep.expected, now);
  const isFavorite = FAVORITE_DESTINATIONS.some((f) => f.toLowerCase() === dep.destination.toLowerCase());
  const showT = !isFavorite && passesTC(stationName, dep.destination);
  const tooSoon = walkMin != null && minutes > 0 && minutes < walkMin;
  const color = GROUP_COLOR[dep.group];
  const urgency = Math.max(0.04, Math.min(1, 1 - minutes / 20));

  return (
    <li
      className={`relative rounded-2xl bg-[#111] border border-white/[0.06] overflow-hidden motion-safe:animate-rise transition-opacity duration-500 ${
        tooSoon || dep.cancelled ? "opacity-40" : ""
      }`}
      style={{ viewTransitionName: `dep-${dep.key.replace(/[^a-zA-Z0-9-]/g, "")}` } as React.CSSProperties}
    >
      <div className="flex items-center justify-between gap-3 py-3.5 pl-3.5 pr-4">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <LineBadge line={dep.line} />
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`text-xl font-bold tracking-tight truncate ${dep.cancelled ? "line-through" : ""}`}>
                {dep.destination}
              </span>
              {isFavorite ? (
                <span className="h-4 w-4 bg-white rounded-full flex items-center justify-center shrink-0" title="Favorite">
                  <Heart size={10} className="text-red-600 fill-current" />
                </span>
              ) : showT ? (
                <span
                  className="h-4 w-4 bg-white rounded-full flex items-center justify-center shrink-0"
                  title="Passes T-Centralen"
                >
                  <span className="text-[#0078BF] font-extrabold text-[10px] leading-none">T</span>
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-white/45 mt-0.5">
              {dep.platform && <span>Track {dep.platform}</span>}
              {dep.isShort && <span className="text-[#fde502] uppercase tracking-wide">Kort tåg</span>}
              {dep.cancelled && <span className="text-red-400 uppercase tracking-wide">Cancelled</span>}
              {tooSoon && !dep.cancelled && <span>Too soon to walk</span>}
            </div>
          </div>
        </div>
        <div className="text-3xl font-bold tracking-tight shrink-0 tabular-nums">
          <Countdown minutes={minutes} />
        </div>
      </div>
      <div className="absolute left-0 bottom-0 h-[3px] w-full bg-white/[0.04]">
        <div
          className="h-full rounded-r-full transition-[width] duration-1000 ease-out"
          style={{ width: `${urgency * 100}%`, backgroundColor: color }}
        />
      </div>
    </li>
  );
}

export function SkeletonList() {
  return (
    <ul className="space-y-3" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <li
          key={i}
          className="h-[74px] rounded-2xl bg-[#111] border border-white/[0.06] flex items-center gap-3.5 px-3.5 overflow-hidden"
        >
          <div className="h-11 w-11 rounded-xl bg-white/[0.06] shimmer" />
          <div className="flex-1 space-y-2">
            <div className="h-4 rounded bg-white/[0.06] shimmer" style={{ width: `${55 - i * 5}%` }} />
            <div className="h-3 w-16 rounded bg-white/[0.04] shimmer" />
          </div>
          <div className="h-7 w-14 rounded bg-white/[0.06] shimmer" />
        </li>
      ))}
    </ul>
  );
}

export function LineFilter({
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
  return (
    <div className="fixed left-0 right-0 z-40 flex justify-center px-4 pointer-events-none bottom-[calc(4.75rem+env(safe-area-inset-bottom))]">
      <div className="flex w-full max-w-sm gap-2 p-1.5 rounded-2xl bg-[#0b0b0b]/90 backdrop-blur-xl border border-white/10 shadow-2xl pointer-events-auto motion-safe:animate-slide-up">
        {groups.map((g) => {
          const active = value === g;
          const c = GROUP_COLOR[g];
          return (
            <button
              key={g}
              onClick={() => onChange(active ? null : g)}
              aria-pressed={active}
              className="flex-1 h-11 rounded-xl font-bold text-base transition-all duration-200 active:scale-95 border-2"
              style={{
                backgroundColor: active ? c : "transparent",
                borderColor: c,
                color: active ? "#fff" : c,
              }}
            >
              {GROUP_LABEL[g]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Notices({ notices }: { notices: Notice[] }) {
  const [open, setOpen] = useState(false);
  if (notices.length === 0) return null;
  return (
    <div className="mx-4 mt-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2.5 px-4 py-3 text-left"
        aria-expanded={open}
      >
        <Info size={16} className="text-amber-300 shrink-0" />
        <span className="flex-1 text-sm font-semibold text-amber-100/90 truncate">
          {open ? `${notices.length} notice${notices.length > 1 ? "s" : ""}` : notices[0].message}
        </span>
        {notices.length > 1 && !open && (
          <span className="text-xs font-bold text-amber-200/70 tabular-nums">+{notices.length - 1}</span>
        )}
        <ChevronDown
          size={16}
          className={`text-amber-200/70 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <ul className="overflow-hidden">
          {notices.map((n) => (
            <li key={n.id} className="px-4 pb-3 text-sm text-amber-50/80 leading-snug">
              {n.message}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");

export function SearchSheet({
  open,
  onClose,
  onSelect,
  onUseLocation,
  coords,
  favorites,
  toggleFavorite,
  showUseLocation,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (s: Station) => void;
  onUseLocation: () => void;
  coords: Coords | null;
  favorites: number[];
  toggleFavorite: (id: number) => void;
  showUseLocation: boolean;
}) {
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(open);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep mounted during the close animation
  useEffect(() => {
    if (open) {
      setVisible(true);
      setQuery("");
      const t = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setVisible(false), 250);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = normalize(query);
    const withDist = STATIONS.map((s) => ({ s, d: coords ? distanceM(coords, s) : null }));
    if (q) {
      return withDist
        .filter(({ s }) => normalize(s.name).includes(q))
        .sort((a, b) => {
          const aStarts = normalize(a.s.name).startsWith(q) ? 0 : 1;
          const bStarts = normalize(b.s.name).startsWith(q) ? 0 : 1;
          return aStarts - bStarts || a.s.name.localeCompare(b.s.name, "sv");
        })
        .slice(0, 20);
    }
    // Nearby when we know where you are, otherwise every station A–Ö
    return coords ? withDist.sort((a, b) => a.d! - b.d!).slice(0, 8) : withDist;
  }, [query, coords]);

  const favStations = favorites
    .map((id) => STATIONS.find((s) => s.siteId === id))
    .filter((s): s is Station => !!s);

  if (!visible) return null;

  const Row = ({ s, d }: { s: Station; d: number | null }) => {
    const fav = favorites.includes(s.siteId);
    return (
      <li className="flex items-center border-b border-white/[0.06]">
        <button
          onClick={() => onSelect(s)}
          className="flex-1 min-w-0 text-left py-3.5 px-2 flex items-center gap-3 active:bg-white/5 rounded-lg transition-colors"
        >
          <div className="flex -space-x-1 shrink-0 w-9">
            {groupsFor(s).map((g) => (
              <span
                key={g}
                className="h-3 w-3 rounded-full ring-2 ring-[#0b0b0b]"
                style={{ backgroundColor: GROUP_COLOR[g] }}
              />
            ))}
          </div>
          <span className="flex-1 text-lg font-bold truncate">{s.name}</span>
          {d != null && <span className="text-sm text-white/40 tabular-nums">{formatDistance(d)}</span>}
        </button>
        <button
          onClick={() => toggleFavorite(s.siteId)}
          className="p-3 active:scale-90 transition-transform"
          aria-label={fav ? `Remove ${s.name} from favorites` : `Add ${s.name} to favorites`}
        >
          <Star size={18} className={fav ? "text-[#fde502] fill-current" : "text-white/25"} />
        </button>
      </li>
    );
  };

  return (
    <div className="fixed inset-0 z-50" data-no-ptr>
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-250 ${
          open ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label="Choose station"
        className={`absolute inset-x-0 bottom-0 top-[max(env(safe-area-inset-top),1.5rem)] bg-[#0b0b0b] rounded-t-3xl border-t border-white/10 flex flex-col transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-white/20" />
        <div className="p-4 flex items-center gap-3">
          <div className="flex-1 min-w-0 flex items-center gap-3 bg-white/[0.07] rounded-2xl px-4 h-12">
            <Search className="text-white/40 shrink-0" size={18} />
            <input
              ref={inputRef}
              type="search"
              enterKeyHint="go"
              placeholder="Search station"
              className="bg-transparent text-white text-lg font-semibold placeholder-white/30 outline-none flex-1 min-w-0"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && results[0] && onSelect(results[0].s)}
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Clear">
                <X className="text-white/40" size={18} />
              </button>
            )}
          </div>
          <button onClick={onClose} className="shrink-0 text-[15px] font-semibold text-white/70 px-1">
            Cancel
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] overscroll-contain">
          {showUseLocation && !query && (
            <button
              onClick={onUseLocation}
              className="w-full mb-2 flex items-center gap-3 py-3.5 px-3 rounded-2xl bg-[#0078BF]/15 text-[#5bb8ff] font-bold active:scale-[0.98] transition-transform"
            >
              <LocateFixed size={20} />
              Use my location
            </button>
          )}

          {!query && favStations.length > 0 && (
            <>
              <SectionLabel>Favorites</SectionLabel>
              <ul>
                {favStations.map((s) => (
                  <Row key={s.siteId} s={s} d={coords ? distanceM(coords, s) : null} />
                ))}
              </ul>
            </>
          )}

          {!query && results.length > 0 && <SectionLabel>{coords ? "Nearby" : "All stations"}</SectionLabel>}
          <ul>
            {results.map(({ s, d }) => (
              <Row key={s.siteId} s={s} d={d} />
            ))}
          </ul>

          {query && results.length === 0 && <p className="text-white/40 text-center mt-10">No stations found.</p>}
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-bold tracking-widest uppercase text-white/35 mt-4 mb-1 px-2">{children}</p>
  );
}
