import { useEffect, useState } from "react";
import { ArrowDownToLine, Footprints, Minus, Plus, SlidersHorizontal } from "lucide-react";
import { GROUP_LABEL, GROUP_NEON, groupsFor, type Station } from "./data/stations";
import { formatDistance } from "./lib/geo";
import { PACE_LABEL, type Pace, type WalkEstimate } from "./lib/walk";


export function WalkSheet({
  open,
  onClose,
  station,
  est,
  pace,
  setPace,
  adjust,
  setAdjust,
}: {
  open: boolean;
  onClose: () => void;
  station: Station;
  est: WalkEstimate;
  pace: Pace;
  setPace: (p: Pace) => void;
  adjust: number;
  setAdjust: (n: number) => void;
}) {
  const [visible, setVisible] = useState(open);
  useEffect(() => {
    if (open) {
      setVisible(true);
      return;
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

  if (!visible) return null;
  const groups = groupsFor(station);
  // Show whole minutes that add up to the total (the total is rounded up once)
  const raw = (g: (typeof groups)[number]) => (est.needMin[g] ?? 0) - est.adjustMin;
  const street = Math.max(0, Math.min(Math.round(est.streetMin), ...groups.map(raw)));
  const inside = (g: (typeof groups)[number]) => Math.max(0, raw(g) - street);
  const multi = groups.length > 1 && new Set(groups.map(inside)).size > 1;

  return (
    <div className="fixed inset-0 z-50" data-no-ptr>
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-250 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label="Time to the platform"
        className={`absolute inset-x-0 bottom-0 mx-auto max-w-xl rounded-t-[28px] bg-[#111] border-t border-white/10 px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto h-1.5 w-10 rounded-full bg-white/20" />
        <h2 className="mt-4 text-[22px] font-extrabold tracking-tight">Time to the platform</h2>
        <p className="text-[14px] text-white/50">{station.name}</p>

        <ul className="mt-5 divide-y divide-white/[0.07]">
          <Row
            icon={<Footprints size={17} />}
            title="Walk to the entrance"
            detail={
              est.streetMin === 0
                ? "You're at the station"
                : `${formatDistance(est.toEntranceM)} to the ${est.usedEntrance ? "nearest entrance" : "station"}`
            }
            value={`${street} min`}
          />
          {multi ? (
            groups.map((g) => (
              <Row
                key={g}
                icon={<ArrowDownToLine size={17} />}
                title={`Down to the ${GROUP_LABEL[g].toLowerCase()} line`}
                titleColor={GROUP_NEON[g]}
                detail="Gates, escalators, platform"
                value={`${inside(g)} min`}
              />
            ))
          ) : (
            <Row
              icon={<ArrowDownToLine size={17} />}
              title="Through the station"
              detail={
                est.kind === "surface"
                  ? "Gates and stairs"
                  : `About ${est.depth ?? "?"} m down · gates, escalators`
              }
              value={`${inside(groups[0])} min`}
            />
          )}
          <li className="flex items-center gap-3 py-3.5">
            <span className="h-9 w-9 rounded-full bg-white/[0.07] flex items-center justify-center text-white/70 shrink-0">
              <SlidersHorizontal size={17} />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-bold">Your adjustment</p>
              <p className="text-[13px] text-white/45">For this station, if the estimate is off</p>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-white/[0.07] p-1">
              <button
                aria-label="Less time"
                onClick={() => setAdjust(Math.max(-5, adjust - 1))}
                className="h-8 w-8 rounded-full flex items-center justify-center active:bg-white/15"
              >
                <Minus size={16} />
              </button>
              <span className="w-12 text-center text-[15px] font-bold tabular-nums">
                {adjust > 0 ? "+" : ""}
                {adjust} min
              </span>
              <button
                aria-label="More time"
                onClick={() => setAdjust(Math.min(10, adjust + 1))}
                className="h-8 w-8 rounded-full flex items-center justify-center active:bg-white/15"
              >
                <Plus size={16} />
              </button>
            </div>
          </li>
        </ul>

        <div className="mt-2 flex items-center justify-between rounded-2xl bg-white/[0.06] px-4 py-3.5">
          <span className="text-[15px] font-bold">Total</span>
          <span className="text-[22px] font-extrabold tabular-nums">
            {Object.values(est.needMin).length > 1 && multi
              ? groups.map((g) => est.needMin[g]).join(" / ")
              : Object.values(est.needMin)[0]}{" "}
            <span className="text-[14px] font-bold text-white/50">min</span>
          </span>
        </div>

        <p className="mt-5 mb-2 text-[13px] font-bold uppercase tracking-[0.12em] text-white/40">Walking pace</p>
        <div className="flex gap-1 rounded-full bg-white/[0.06] p-1">
          {(Object.keys(PACE_LABEL) as Pace[]).map((p) => (
            <button
              key={p}
              onClick={() => setPace(p)}
              aria-pressed={pace === p}
              className="flex-1 h-10 rounded-full text-[14px] font-bold transition-colors"
              style={{
                backgroundColor: pace === p ? "rgba(255,255,255,0.14)" : "transparent",
                color: pace === p ? "#fff" : "rgba(255,255,255,0.55)",
              }}
            >
              {PACE_LABEL[p]}
            </button>
          ))}
        </div>

        <p className="mt-5 text-[12px] leading-relaxed text-white/35">
          Estimated from the nearest entrance (OpenStreetMap) and how deep the platform is (Wikipedia).
          SL doesn't publish walking times inside stations.
        </p>
      </div>
    </div>
  );
}

function Row({
  icon,
  title,
  titleColor,
  detail,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  titleColor?: string;
  detail: string;
  value: string;
}) {
  return (
    <li className="flex items-center gap-3 py-3.5">
      <span className="h-9 w-9 rounded-full bg-white/[0.07] flex items-center justify-center text-white/70 shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-bold" style={{ color: titleColor }}>
          {title}
        </p>
        <p className="text-[13px] text-white/45 truncate">{detail}</p>
      </div>
      <span className="text-[17px] font-extrabold tabular-nums shrink-0">{value}</span>
    </li>
  );
}
