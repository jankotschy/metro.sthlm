import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { fetchBoard, type DepartureBoard } from "./lib/sl";
import { load, save } from "./lib/storage";
import type { Coords } from "./lib/geo";

const REFRESH_MS = 30_000;
const CACHE_MAX_AGE_MS = 30 * 60_000;

/** Current time, re-rendered on an interval (keeps countdowns live between fetches). */
export function useNow(intervalMs = 5000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, intervalMs);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [intervalMs]);
  return now;
}

export type GeoStatus = "locating" | "ok" | "denied" | "unavailable";

/**
 * Fast first fix (coarse, may reuse a recent cached position), then a
 * high-accuracy watch. Set up exactly once.
 */
export function useGeolocation() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [status, setStatus] = useState<GeoStatus>(() =>
    typeof navigator !== "undefined" && "geolocation" in navigator ? "locating" : "unavailable",
  );

  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    let gotFix = false;
    const onPos = (p: GeolocationPosition) => {
      gotFix = true;
      setStatus("ok");
      setCoords((prev) => {
        const next = { lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy };
        // Ignore a worse reading that arrives after a better one
        if (prev && prev.accuracy !== undefined && next.accuracy > prev.accuracy * 3 && next.accuracy > 200) return prev;
        return next;
      });
    };
    const onErr = (e: GeolocationPositionError) => {
      if (e.code === e.PERMISSION_DENIED) setStatus("denied");
      else if (!gotFix) setStatus("unavailable");
    };

    navigator.geolocation.getCurrentPosition(onPos, () => {}, {
      enableHighAccuracy: false,
      maximumAge: 5 * 60_000,
      timeout: 8000,
    });
    const id = navigator.geolocation.watchPosition(onPos, onErr, {
      enableHighAccuracy: true,
      maximumAge: 15_000,
      timeout: 30_000,
    });
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  return { coords, status };
}

function withTransition(update: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (doc.startViewTransition && !reduce && document.visibilityState === "visible") {
    doc.startViewTransition(() => flushSync(update));
  } else {
    update();
  }
}

/** Departures for one site: cached instantly, refreshed every 30 s while visible. */
export function useBoard(siteId: number | null) {
  const [board, setBoard] = useState<DepartureBoard | null>(() => {
    const cached = load<DepartureBoard | null>("board", null);
    return cached && Date.now() - cached.fetchedAt < CACHE_MAX_AGE_MS ? cached : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const siteRef = useRef(siteId);
  siteRef.current = siteId;

  const refresh = useCallback(async () => {
    const id = siteRef.current;
    if (id == null) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    try {
      const next = await fetchBoard(id, ctrl.signal);
      if (ctrl.signal.aborted || siteRef.current !== id) return;
      withTransition(() => {
        setBoard(next);
        setError(null);
      });
      save("board", next);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError(navigator.onLine === false ? "You're offline. Showing the last known times." : (e as Error).message);
    } finally {
      if (abortRef.current === ctrl) setLoading(false);
    }
  }, []);

  // Fetch whenever the station changes
  useEffect(() => {
    if (siteId == null) return;
    setError(null);
    refresh();
  }, [siteId, refresh]);

  // Poll while visible; refresh immediately when coming back to the app
  useEffect(() => {
    if (siteId == null) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = () => {
      clearInterval(timer);
      timer = setInterval(refresh, REFRESH_MS);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        refresh();
        start();
      } else {
        clearInterval(timer);
      }
    };
    start();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", refresh);
    };
  }, [siteId, refresh]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const current = board && board.siteId === siteId ? board : null;
  return { board: current, staleBoard: board, loading, error, refresh };
}

/** Pull-to-refresh for touch devices. Returns the current pull distance (px). */
export function usePullToRefresh(onRefresh: () => Promise<unknown> | void, threshold = 70) {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef<number | null>(null);
  const pullRef = useRef(0);
  const cb = useRef(onRefresh);
  cb.current = onRefresh;

  useEffect(() => {
    const onStart = (e: TouchEvent) => {
      if (window.scrollY > 0 || (e.target as HTMLElement).closest("[data-no-ptr]")) return;
      startY.current = e.touches[0].clientY;
    };
    const onMove = (e: TouchEvent) => {
      if (startY.current == null) return;
      const dy = e.touches[0].clientY - startY.current;
      if (dy <= 0) {
        pullRef.current = 0;
        setPull(0);
        return;
      }
      // Rubber-band resistance
      const d = Math.min(120, dy * 0.5);
      pullRef.current = d;
      setPull(d);
    };
    const onEnd = async () => {
      if (startY.current == null) return;
      startY.current = null;
      if (pullRef.current >= threshold) {
        setRefreshing(true);
        setPull(threshold * 0.7);
        navigator.vibrate?.(10);
        try {
          await cb.current();
        } finally {
          setRefreshing(false);
          setPull(0);
        }
      } else {
        setPull(0);
      }
      pullRef.current = 0;
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [threshold]);

  return { pull, refreshing, ready: pull >= threshold };
}
