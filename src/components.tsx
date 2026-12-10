import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ChevronDown, LocateFixed, Search, Star, X } from "lucide-react";
import { GROUP_COLOR, STATIONS, groupsFor, type Station } from "./data/stations";
import type { Disruption } from "./lib/disruptions";
import { distanceM, formatDistance, type Coords } from "./lib/geo";

export function Notices({ items }: { items: Disruption[] }) {
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;
  // Delays and cancellations are red; SL's own traffic messages amber
  const severe = items.some((i) => i.kind !== "notice");
  const tone = severe
    ? { box: "border-[#FF5252]/30 bg-[#FF5252]/[0.08]", icon: "text-[#FF6B6B]", text: "text-red-50/90", sub: "text-red-100/70" }
    : { box: "border-amber-400/20 bg-amber-400/[0.06]", icon: "text-amber-300", text: "text-amber-100/90", sub: "text-amber-50/80" };
  return (
    <div className={`rounded-2xl border overflow-hidden motion-safe:animate-fade-in ${tone.box}`} role="status">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2.5 px-4 py-3 text-left"
        aria-expanded={open}
      >
        <AlertTriangle size={16} className={`shrink-0 ${tone.icon}`} />
        <span className={`flex-1 text-sm font-semibold truncate ${tone.text}`}>
          {open ? `Disruption${items.length > 1 ? `s (${items.length})` : ""}` : items[0].text}
        </span>
        {items.length > 1 && !open && (
          <span className={`text-xs font-bold tabular-nums ${tone.sub}`}>+{items.length - 1}</span>
        )}
        <ChevronDown size={16} className={`transition-transform duration-300 ${tone.sub} ${open ? "rotate-180" : ""}`} />
      </button>
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <ul className="overflow-hidden">
          {items.map((n) => (
            <li key={n.id} className={`px-4 pb-3 text-sm leading-snug ${tone.sub}`}>
              {n.text}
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
