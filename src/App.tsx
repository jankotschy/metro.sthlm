import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Clock, LocateFixed, MapPin, RefreshCw, Search, Star, WifiOff } from "lucide-react";
import { STATION_BY_ID, type LineGroup, type Station } from "./data/stations";
import { distanceM, formatDistance, nearestStations } from "./lib/geo";
import { estimateWalk, minNeed, type Pace } from "./lib/walk";
import { WalkSheet } from "./WalkSheet";
import { findDisruptions } from "./lib/disruptions";
import { load, save } from "./lib/storage";
import { useBoard, useGeolocation, useNow, usePullToRefresh } from "./hooks";
import { Notices, SearchSheet } from "./components";
import { BoardRow, LineTabs, NextTrainCard, SkeletonBoard, SmartStatus, groupByDirection, hideTowards } from "./board";

// Only switch to a different "nearest" station once it is clearly closer,
// so standing between two stations doesn't make the board flicker.
const SWITCH_MARGIN_M = 75;

export default function App() {
  const now = useNow(5000);
  const { coords, status: geoStatus } = useGeolocation();

  // Station chosen by hand in search. null = follow GPS.
  const [pinnedId, setPinnedId] = useState<number | null>(null);
  // Nearest station by GPS; starts as the last station we showed, so the
  // board appears instantly from cache while GPS warms up.
  const [nearestId, setNearestId] = useState<number | null>(() => load<{ siteId: number } | null>("board", null)?.siteId ?? null);
  const hadFixRef = useRef(false);

  useEffect(() => {
    if (!coords) return;
    const [best] = nearestStations(coords, 1);
    setNearestId((cur) => {
      const curStation = cur != null ? STATION_BY_ID.get(cur) : undefined;
      // First real fix always wins over the cached guess
      if (!hadFixRef.current || !curStation) return best.station.siteId;
      if (best.station.siteId === cur) return cur;
      return best.distance < distanceM(coords, curStation) - SWITCH_MARGIN_M ? best.station.siteId : cur;
    });
    hadFixRef.current = true;
  }, [coords]);

  const siteId = pinnedId ?? nearestId;
  const station: Station | undefined = siteId != null ? STATION_BY_ID.get(siteId) : undefined;
  const { board, staleBoard, loading, error, refresh } = useBoard(siteId);
  const shownBoard = board ?? (staleBoard && staleBoard.siteId === siteId ? staleBoard : null);

  const distance = coords && station ? distanceM(coords, station) : null;
  // Time from where you are to the platform: street walk to the nearest
  // entrance + time inside the station (depth) + your own adjustment.
  const [pace, setPaceState] = useState<Pace>(() => load("pace", "normal"));
  const setPace = (p: Pace) => {
    setPaceState(p);
    save("pace", p);
  };
  const [adjustments, setAdjustments] = useState<Record<number, number>>(() => load("adjust", {}));
  const adjust = station ? (adjustments[station.siteId] ?? 0) : 0;
  const setAdjust = (n: number) => {
    if (!station) return;
    setAdjustments((a) => {
      const next = { ...a, [station.siteId]: n };
      save("adjust", next);
      return next;
    });
  };
  const walk = useMemo(
    () => (coords && station && distance != null && distance < 2500 ? estimateWalk(coords, station, pace, adjust) : null),
    [coords, station, distance, pace, adjust],
  );
  const need = walk?.needMin ?? null;
  const [walkOpen, setWalkOpen] = useState(false);

  const [filter, setFilter] = useState<LineGroup | null>(null);
  useEffect(() => setFilter(null), [siteId]);

  const [searchOpen, setSearchOpen] = useState(false);
  const [favorites, setFavorites] = useState<number[]>(() => load("favorites", []));
  const toggleFavorite = useCallback((id: number) => {
    setFavorites((f) => {
      const next = f.includes(id) ? f.filter((x) => x !== id) : [...f, id];
      save("favorites", next);
      return next;
    });
  }, []);

  // All trains this station shows (e.g. without Ropsten-bound ones at Gärdet)
  const relevant = useMemo(
    () => (!shownBoard ? [] : station ? hideTowards(shownBoard.departures, station.name) : shownBoard.departures),
    [shownBoard, station],
  );
  const departures = useMemo(
    // Hide trains that left more than a minute ago (cached data can be old)
    () => relevant.filter((d) => d.expected > now - 60_000 && (!filter || d.group === filter)),
    [relevant, now, filter],
  );
  const disruptions = useMemo(
    () => (shownBoard ? findDisruptions(relevant, shownBoard.notices, now) : []),
    [relevant, shownBoard, now],
  );

  const directions = useMemo(() => groupByDirection(departures, now, need), [departures, now, need]);

  const { pull, refreshing, ready } = usePullToRefresh(refresh);
  const spinning = loading || refreshing;

  // When location is off and nothing is chosen, open search straight away
  useEffect(() => {
    if ((geoStatus === "denied" || geoStatus === "unavailable") && siteId == null) setSearchOpen(true);
  }, [geoStatus, siteId]);

  const selectStation = (s: Station) => {
    setSearchOpen(false);
    // Picking the station you're nearest to just means "follow GPS"
    setPinnedId(s.siteId === nearestId && coords ? null : s.siteId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isFav = station ? favorites.includes(station.siteId) : false;
  const lastUpdated = shownBoard ? new Date(shownBoard.fetchedAt) : null;
  const isStale = shownBoard && now - shownBoard.fetchedAt > 90_000;

  let subtitle: string;
  if (walk) subtitle = `${pinnedId ? "Chosen · " : ""}${formatDistance(walk.toEntranceM)} · ${minNeed(walk)} min to platform`;
  else if (pinnedId) subtitle = distance != null ? `Chosen station · ${formatDistance(distance)}` : "Chosen station";
  else if (geoStatus === "locating") subtitle = "Finding your location…";
  else subtitle = "Nearest metro";

  return (
    <div className="min-h-[100dvh] bg-black text-white font-sans antialiased">
      {/* Pull-to-refresh indicator */}
      <div
        className="fixed left-0 right-0 z-20 flex justify-center pointer-events-none"
        style={{
          top: `calc(env(safe-area-inset-top) + 7rem)`,
          transform: `translateY(${pull - 40}px)`,
          opacity: Math.min(1, pull / 50),
          transition: pull === 0 || refreshing ? "transform 300ms ease, opacity 300ms ease" : "none",
        }}
      >
        <div className="h-9 w-9 rounded-full bg-[#1a1a1a] border border-white/10 flex items-center justify-center shadow-lg">
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
            style={{ transform: refreshing ? undefined : `rotate(${pull * 3}deg)`, color: ready || refreshing ? "#fff" : "#888" }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-xl">
        {/* HEADER */}
        <header className="sticky top-0 z-30 px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-4 bg-black/80 backdrop-blur-2xl">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-white/50">
                {pinnedId ? <MapPin size={13} /> : <LocateFixed size={13} />}
                <span className="text-[13px] font-semibold truncate">{subtitle}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-2 min-w-0">
                <h1
                  key={station?.siteId ?? "none"}
                  className="text-[34px] font-extrabold tracking-[-0.02em] truncate leading-[1.1] motion-safe:animate-fade-in"
                >
                  {station ? station.name : geoStatus === "locating" ? "Locating…" : "Choose a station"}
                </h1>
                {station && (
                  <button
                    onClick={() => toggleFavorite(station.siteId)}
                    className="p-1.5 -m-1 active:scale-90 transition-transform"
                    aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
                  >
                    <Star size={20} className={isFav ? "text-[#fde502] fill-current" : "text-white/25"} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex gap-2 items-center shrink-0 pt-1">
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search stations"
                className="h-11 w-11 flex items-center justify-center bg-white/[0.08] rounded-full active:scale-90 transition-transform"
              >
                <Search size={19} />
              </button>
              <button
                onClick={() => refresh()}
                disabled={spinning || !station}
                aria-label="Refresh"
                className="h-11 w-11 flex items-center justify-center bg-white/[0.08] rounded-full active:scale-90 transition-transform disabled:opacity-60"
              >
                <RefreshCw size={19} className={spinning ? "animate-spin" : ""} />
              </button>
            </div>
          </div>

          {pinnedId && geoStatus === "ok" && (
            <button
              onClick={() => setPinnedId(null)}
              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#3BA3FF] bg-[#3BA3FF]/15 rounded-full px-3 py-1.5 active:scale-95 transition-transform motion-safe:animate-fade-in"
            >
              <LocateFixed size={13} /> Back to nearest
            </button>
          )}
        </header>

        <main className="px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] space-y-4">
          {error && (
            <div className="flex items-center gap-2.5 rounded-2xl bg-white/[0.06] px-4 py-3 text-sm text-white/75 motion-safe:animate-fade-in">
              <WifiOff size={16} className="text-amber-300 shrink-0" />
              <span className="flex-1">{error}</span>
              <button onClick={() => refresh()} className="font-bold text-white">
                Retry
              </button>
            </div>
          )}

          {(geoStatus === "denied" || geoStatus === "unavailable") && !pinnedId && !station && (
            <div className="mt-4 rounded-[28px] bg-white/[0.05] p-6 text-center">
              <LocateFixed className="mx-auto mb-3 text-white/40" size={28} />
              <p className="text-lg font-bold">Location is off</p>
              <p className="text-[15px] text-white/50 mt-1">
                Allow location access to see the closest station, or pick one yourself.
              </p>
              <button
                onClick={() => setSearchOpen(true)}
                className="mt-5 rounded-full bg-white text-black font-bold px-6 py-3 active:scale-95 transition-transform"
              >
                Choose station
              </button>
            </div>
          )}

          {((station && !shownBoard) || (!station && geoStatus === "locating")) && <SkeletonBoard />}

          {shownBoard && station && (
            <div className={`space-y-4 transition-opacity duration-300 ${board ? "" : "opacity-60"}`}>
              <SmartStatus departures={departures} now={now} need={need} onOpen={walk ? () => setWalkOpen(true) : undefined} />
              <Notices items={disruptions} />

              {directions.length > 0 && (
                <section className="space-y-3" aria-label="Next trains">
                  {directions.map((dir) => (
                    <NextTrainCard key={dir.key} dir={dir} now={now} stationName={station.name} />
                  ))}
                </section>
              )}

              <section aria-label="All departures" className="pt-4">
                <div className="flex items-center justify-between gap-3 pb-1">
                  <h2 className="text-[20px] font-extrabold tracking-tight">Departures</h2>
                  <LineTabs station={station} value={filter} onChange={setFilter} />
                </div>
                {departures.length === 0 ? (
                  <div className="text-center py-16 text-white/40 motion-safe:animate-fade-in">
                    <Clock size={40} className="mx-auto mb-3 opacity-40" />
                    <p className="text-[17px] font-semibold">No departures in the next hour</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-white/[0.07]">
                    {departures.map((dep) => (
                      <BoardRow key={dep.key} dep={dep} now={now} stationName={station.name} need={need} />
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}

          <footer className="pt-6 text-center text-[12px] font-medium text-white/30">
            Data from Trafiklab &amp; SL
            {lastUpdated && (
              <span className={isStale ? "text-amber-400/80" : ""}>
                {" "}· Updated {lastUpdated.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </footer>
        </main>
      </div>

      {station && walk && (
        <WalkSheet
          open={walkOpen}
          onClose={() => setWalkOpen(false)}
          station={station}
          est={walk}
          pace={pace}
          setPace={setPace}
          adjust={adjust}
          setAdjust={setAdjust}
        />
      )}

      <SearchSheet
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={selectStation}
        onUseLocation={() => {
          setPinnedId(null);
          setSearchOpen(false);
        }}
        showUseLocation={!!pinnedId && geoStatus === "ok"}
        coords={coords}
        favorites={favorites}
        toggleFavorite={toggleFavorite}
      />
    </div>
  );
}
