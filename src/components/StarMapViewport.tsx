import React, { useMemo } from 'react';
import { Fuel, Navigation, Rocket, ShieldAlert, Wrench } from 'lucide-react';
import {
  computeShipStats,
  findHyperspacePath,
  getActiveMissions,
  getActiveShip,
  getStarSystem,
  getUsedCargoTons,
  REGION_META,
  STAR_SYSTEMS,
  type PilotProfileState,
} from '@/core/galaxy';

interface StarMapViewportProps {
  readonly state: PilotProfileState;
  readonly onSelectSystem: (systemId: string) => void;
  readonly onJumpToSystem: (systemId: string) => void;
  readonly onRefuel: () => void;
}

const BACKGROUND_STARS: readonly { x: number; y: number; r: number; o: number }[] = Array.from(
  { length: 78 },
  (_, idx) => {
    const x = ((idx * 137 + 41) % 700) + 10;
    const y = ((idx * 251 + 73) % 540) + 10;
    const r = idx % 5 === 0 ? 1.5 : idx % 3 === 0 ? 1.05 : 0.7;
    const o = 0.2 + ((idx * 29) % 65) / 100;
    return { x, y, r, o };
  },
);

export const StarMapViewport: React.FC<StarMapViewportProps> = ({
  state,
  onSelectSystem,
  onJumpToSystem,
  onRefuel,
}) => {
  const currentSys = getStarSystem(state.currentSystemId) ?? STAR_SYSTEMS[0]!;
  const selectedSys = getStarSystem(state.selectedSystemId) ?? currentSys;
  const activeShip = getActiveShip(state);
  const stats = useMemo(
    () => computeShipStats(activeShip, getUsedCargoTons(state)),
    [activeShip, state],
  );

  const plannedPath = useMemo(
    () => findHyperspacePath(currentSys.id, selectedSys.id) ?? [currentSys.id],
    [currentSys.id, selectedSys.id],
  );

  const routeHops = Math.max(0, plannedPath.length - 1);
  const routeFuelCost = routeHops * stats.jumpFuelCost;
  const hasEnoughFuel = activeShip.fuel >= routeFuelCost;

  const activeMissionDestinations = useMemo(() => {
    const dests = new Set<string>();
    for (const m of getActiveMissions(state)) {
      dests.add(m.destinationSystemId);
    }
    return dests;
  }, [state]);

  const uniqueEdges = useMemo(() => {
    const seen = new Set<string>();
    const edges: { from: string; to: string; key: string }[] = [];
    for (const sys of STAR_SYSTEMS) {
      for (const target of sys.links) {
        const key = sys.id < target ? `${sys.id}::${target}` : `${target}::${sys.id}`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push({ from: sys.id, to: target, key });
        }
      }
    }
    return edges;
  }, []);

  const routeEdgeSet = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i < plannedPath.length - 1; i += 1) {
      const a = plannedPath[i]!;
      const b = plannedPath[i + 1]!;
      set.add(a < b ? `${a}::${b}` : `${b}::${a}`);
    }
    return set;
  }, [plannedPath]);

  const missingFuel = stats.fuelCapacity - activeShip.fuel;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-[var(--es-border)] bg-[#070a12] text-[#e6f0ff]">
      {/* Map Header Overlay Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-[#0a101d]/95 px-3.5 py-2 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-semibold tracking-wider text-cyan-300 uppercase">
            Hyperspace Chart · 18 Systems
          </span>
          <div className="hidden items-center gap-2.5 sm:flex">
            {(['republic-core', 'free-worlds', 'syndicate-frontier'] as const).map((regionId) => (
              <span key={regionId} className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: REGION_META[regionId].color }}
                />
                {REGION_META[regionId].name}
              </span>
            ))}
          </div>
        </div>
        <div className="es-mono flex items-center gap-3 text-[11px] text-slate-300">
          <span>
            POS: <strong className="text-cyan-300">{currentSys.name}</strong>
          </span>
          <span>
            FUEL:{' '}
            <strong className={activeShip.fuel < stats.jumpFuelCost ? 'text-amber-400' : 'text-emerald-300'}>
              {activeShip.fuel}/{stats.fuelCapacity}
            </strong>
          </span>
        </div>
      </div>

      {/* SVG Interactive Star Map */}
      <div className="es-space-bg relative min-h-[300px] flex-1 overflow-hidden">
        <svg
          data-testid="es-starmap-svg"
          viewBox="0 0 720 560"
          className="h-full w-full select-none"
          role="img"
          aria-label="Endless Sky 18-system hyperspace star map"
        >
          <defs>
            <radialGradient id="es-nebula-republic" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="es-nebula-free" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="es-nebula-syndicate" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <filter id="es-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle Astrogation Coordinate Grid */}
          <g stroke="rgba(56, 189, 248, 0.06)" strokeWidth="1">
            {[90, 180, 270, 360, 450, 540, 630].map((gx) => (
              <line key={`vx-${gx}`} x1={gx} y1={0} x2={gx} y2={560} />
            ))}
            {[80, 160, 240, 320, 400, 480].map((gy) => (
              <line key={`hy-${gy}`} x1={0} y1={gy} x2={720} y2={gy} />
            ))}
          </g>

          {/* Faction Nebula Washes */}
          <ellipse cx="305" cy="180" rx="180" ry="135" fill="url(#es-nebula-republic)" />
          <ellipse cx="200" cy="395" rx="195" ry="145" fill="url(#es-nebula-free)" />
          <ellipse cx="538" cy="242" rx="170" ry="165" fill="url(#es-nebula-syndicate)" />

          {/* Region Sector Watermarks */}
          <text
            x="295"
            y="38"
            textAnchor="middle"
            fill="rgba(56, 189, 248, 0.34)"
            fontSize="11"
            fontWeight="700"
            letterSpacing="3"
          >
            REPUBLIC CORE
          </text>
          <text
            x="140"
            y="538"
            textAnchor="middle"
            fill="rgba(52, 211, 153, 0.36)"
            fontSize="11"
            fontWeight="700"
            letterSpacing="3"
          >
            FREE WORLDS
          </text>
          <text
            x="585"
            y="455"
            textAnchor="middle"
            fill="rgba(251, 191, 36, 0.36)"
            fontSize="11"
            fontWeight="700"
            letterSpacing="3"
          >
            SYNDICATE FRONTIER
          </text>

          {/* Parallax Starfield Backdrop */}
          <g>
            {BACKGROUND_STARS.map((st, idx) => (
              <circle
                key={`bg-star-${idx}`}
                cx={st.x}
                cy={st.y}
                r={st.r}
                fill="#e2e8f0"
                opacity={st.o}
              />
            ))}
          </g>

          {/* Hyperspace Lanes */}
          <g>
            {uniqueEdges.map((edge) => {
              const a = getStarSystem(edge.from);
              const b = getStarSystem(edge.to);
              if (!a || !b) return null;
              const isRoute = routeEdgeSet.has(edge.key);
              const isDirectFromCurrent =
                edge.from === currentSys.id || edge.to === currentSys.id;

              return (
                <line
                  key={edge.key}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={
                    isRoute
                      ? hasEnoughFuel
                        ? '#22d3ee'
                        : '#f59e0b'
                      : isDirectFromCurrent
                        ? 'rgba(125, 211, 252, 0.45)'
                        : 'rgba(148, 163, 184, 0.22)'
                  }
                  strokeWidth={isRoute ? 2.8 : isDirectFromCurrent ? 1.6 : 1.1}
                  strokeDasharray={isRoute ? (hasEnoughFuel ? '6 3' : '4 4') : undefined}
                  filter={isRoute ? 'url(#es-glow)' : undefined}
                />
              );
            })}
          </g>

          {/* Star System Nodes */}
          <g>
            {STAR_SYSTEMS.map((sys) => {
              const isCurrent = sys.id === currentSys.id;
              const isSelected = sys.id === selectedSys.id;
              const isOnRoute = plannedPath.includes(sys.id);
              const hasMission = activeMissionDestinations.has(sys.id);
              const regionColor = REGION_META[sys.region].color;

              return (
                <g
                  key={sys.id}
                  data-testid={`es-star-node-${sys.id}`}
                  onClick={() => onSelectSystem(sys.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${sys.name} (${sys.planetName}, ${REGION_META[sys.region].name})`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectSystem(sys.id);
                    }
                  }}
                >
                  {/* Hit area */}
                  <circle cx={sys.x} cy={sys.y} r={20} fill="transparent" />

                  {/* Current ship pulse ring */}
                  {isCurrent && (
                    <circle
                      cx={sys.x}
                      cy={sys.y}
                      r={16}
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="2"
                      className="es-pulse-ring"
                    />
                  )}

                  {/* Mission Destination Diamond */}
                  {hasMission && (
                    <polygon
                      points={`${sys.x},${sys.y - 16} ${sys.x + 16},${sys.y} ${sys.x},${sys.y + 16} ${sys.x - 16},${sys.y}`}
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="1.8"
                      strokeDasharray="3 2"
                    />
                  )}

                  {/* Selection Reticle */}
                  {isSelected && (
                    <circle
                      cx={sys.x}
                      cy={sys.y}
                      r={13}
                      fill="none"
                      stroke={hasEnoughFuel ? '#22d3ee' : '#f59e0b'}
                      strokeWidth="2"
                    />
                  )}

                  {/* Region Halo */}
                  <circle
                    cx={sys.x}
                    cy={sys.y}
                    r={isCurrent ? 9.5 : isOnRoute ? 8 : 6.5}
                    fill={regionColor}
                    opacity={isCurrent || isSelected ? 0.34 : 0.2}
                  />

                  {/* Star Core */}
                  <circle
                    cx={sys.x}
                    cy={sys.y}
                    r={isCurrent ? 5.6 : 4.4}
                    fill={sys.starColor}
                    stroke={isCurrent ? '#ffffff' : regionColor}
                    strokeWidth={isCurrent ? 1.8 : 1.2}
                    filter={isCurrent || isSelected ? 'url(#es-glow)' : undefined}
                  />

                  {/* System Label */}
                  <text
                    x={sys.x}
                    y={sys.y + 21}
                    textAnchor="middle"
                    fill={isCurrent ? '#ffffff' : isSelected ? '#67e8f9' : '#cbd5e1'}
                    fontSize={isCurrent || isSelected ? '11.5' : '10.2'}
                    fontWeight={isCurrent || isSelected ? '700' : '500'}
                  >
                    {sys.name}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Bottom Astrogation & Jump Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cyan-500/20 bg-[#0b1221] px-4 py-2.5 text-xs">
        <div className="min-w-[200px] flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-white">{selectedSys.name}</span>
            <span className="text-slate-400">· {selectedSys.planetName}</span>
            <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${REGION_META[selectedSys.region].badgeClass}`}>
              {REGION_META[selectedSys.region].name}
            </span>
            {selectedSys.hasShipyard && (
              <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-cyan-300">
                <Wrench className="h-2.5 w-2.5" /> Shipyard
              </span>
            )}
            {selectedSys.dangerLevel >= 3 && (
              <span className="inline-flex items-center gap-1 rounded bg-rose-950/70 px-1.5 py-0.5 text-[10px] text-rose-300">
                <ShieldAlert className="h-2.5 w-2.5" /> Pirate Activity
              </span>
            )}
          </div>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
            {routeHops > 0
              ? `BFS Route (${routeHops} ${routeHops === 1 ? 'hop' : 'hops'}, ${routeFuelCost} fuel): ${plannedPath
                  .map((id) => getStarSystem(id)?.name ?? id)
                  .join(' → ')}`
              : selectedSys.description}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {missingFuel > 0 && (
            <button
              type="button"
              onClick={onRefuel}
              data-testid="es-refuel-btn"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-500/25"
            >
              <Fuel className="h-3.5 w-3.5" />
              Refuel (+{missingFuel})
            </button>
          )}
          <button
            type="button"
            data-testid="es-jump-btn"
            disabled={routeHops === 0 || !hasEnoughFuel || !stats.hasHyperdrive}
            onClick={() => onJumpToSystem(selectedSys.id)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-sm shadow-cyan-500/30 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            {routeHops > 0 ? <Rocket className="h-3.5 w-3.5" /> : <Navigation className="h-3.5 w-3.5" />}
            {routeHops === 0
              ? 'In System'
              : hasEnoughFuel
                ? `Jump (${routeHops} ${routeHops === 1 ? 'hop' : 'hops'} · -${routeFuelCost} fuel)`
                : `Need ${routeFuelCost} Fuel`}
          </button>
        </div>
      </div>
    </div>
  );
};
