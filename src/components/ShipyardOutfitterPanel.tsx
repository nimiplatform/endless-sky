import React, { useMemo, useState } from 'react';
import { Cpu, Flame, Minus, Plus, Rocket, Shield, Wrench, Zap } from 'lucide-react';
import {
  computeShipStats,
  getActiveShip,
  getStarSystem,
  getUsedCargoTons,
  OUTFIT_BY_ID,
  OUTFIT_CATALOG,
  SHIP_BY_ID,
  SHIP_CATALOG,
  type OutfitCategory,
  type PilotProfileState,
} from '@/core/galaxy';

interface ShipyardOutfitterPanelProps {
  readonly state: PilotProfileState;
  readonly onInstallOutfit: (outfitId: string) => void;
  readonly onRemoveOutfit: (outfitId: string) => void;
  readonly onBuyShip: (hullId: string) => void;
  readonly onSelectFlagship: (shipUid: string) => void;
}

const CATEGORY_LABELS: Readonly<Record<OutfitCategory, string>> = {
  engine: 'Thrusters',
  power: 'Reactors',
  system: 'Systems & Cargo',
  weapon: 'Weapons',
};

export const ShipyardOutfitterPanel: React.FC<ShipyardOutfitterPanelProps> = ({
  state,
  onInstallOutfit,
  onRemoveOutfit,
  onBuyShip,
  onSelectFlagship,
}) => {
  const [subTab, setSubTab] = useState<'outfitter' | 'shipyard'>('outfitter');
  const [category, setCategory] = useState<OutfitCategory>('system');

  const sys = getStarSystem(state.currentSystemId);
  const activeShip = getActiveShip(state);
  const stats = useMemo(
    () => computeShipStats(activeShip, getUsedCargoTons(state)),
    [activeShip, state],
  );

  const installedCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const id of activeShip.outfits) {
      map.set(id, (map.get(id) ?? 0) + 1);
    }
    return map;
  }, [activeShip.outfits]);

  const filteredOutfits = useMemo(
    () => OUTFIT_CATALOG.filter((o) => o.category === category),
    [category],
  );

  return (
    <div className="flex flex-col gap-3 text-xs">
      {/* Sub-mode Toggle */}
      <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[var(--es-bg-elevated)] p-1">
        <button
          type="button"
          onClick={() => setSubTab('outfitter')}
          className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 font-semibold transition ${
            subTab === 'outfitter'
              ? 'bg-cyan-500 text-slate-950'
              : 'text-[var(--es-text-muted)] hover:text-[var(--es-text)]'
          }`}
        >
          <Wrench className="h-3.5 w-3.5" /> Outfitter
        </button>
        <button
          type="button"
          onClick={() => setSubTab('shipyard')}
          className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 font-semibold transition ${
            subTab === 'shipyard'
              ? 'bg-amber-500 text-slate-950'
              : 'text-[var(--es-text-muted)] hover:text-[var(--es-text)]'
          }`}
        >
          <Rocket className="h-3.5 w-3.5" /> Shipyard &amp; Fleet ({state.fleet.length})
        </button>
      </div>

      {/* Live Engineering Telemetry */}
      <div className="es-panel-soft rounded-lg p-3">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <span className="font-semibold text-[var(--es-text)]">{activeShip.name}</span>
            <span className="ml-2 text-[11px] text-cyan-400">{stats.hullSpec.name}</span>
          </div>
          <span className="es-mono text-[11px] text-[var(--es-text-muted)]">
            Mass {stats.totalMass}t · DPS {stats.dps}
          </span>
        </div>

        <div className="es-mono grid grid-cols-3 gap-2 text-[11px]">
          <div className="rounded border border-[var(--es-border)] px-2 py-1.5">
            <div className="text-[10px] text-[var(--es-text-muted)]">Outfit Space</div>
            <div className="font-semibold">
              {stats.outfitSpaceUsed}/{stats.outfitSpaceMax}t
            </div>
          </div>
          <div className="rounded border border-[var(--es-border)] px-2 py-1.5">
            <div className="flex items-center gap-1 text-[10px] text-[var(--es-text-muted)]">
              <Zap className="h-2.5 w-2.5 text-amber-400" /> Net Power
            </div>
            <div className={`font-semibold ${stats.netPower < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {stats.netPower >= 0 ? `+${stats.netPower}` : stats.netPower} MW
            </div>
          </div>
          <div className="rounded border border-[var(--es-border)] px-2 py-1.5">
            <div className="flex items-center gap-1 text-[10px] text-[var(--es-text-muted)]">
              <Flame className="h-2.5 w-2.5 text-cyan-400" /> Cooling
            </div>
            <div className={`font-semibold ${stats.netThermalMargin < 0 ? 'text-rose-400' : 'text-cyan-400'}`}>
              +{stats.netThermalMargin}
            </div>
          </div>
          <div className="rounded border border-[var(--es-border)] px-2 py-1.5">
            <div className="text-[10px] text-[var(--es-text-muted)]">Weapon Cap</div>
            <div className="font-semibold">
              {stats.weaponSpaceUsed}/{stats.weaponSpaceMax}t
            </div>
          </div>
          <div className="rounded border border-[var(--es-border)] px-2 py-1.5">
            <div className="text-[10px] text-[var(--es-text-muted)]">Engine Cap</div>
            <div className="font-semibold">
              {stats.engineSpaceUsed}/{stats.engineSpaceMax}t
            </div>
          </div>
          <div className="rounded border border-[var(--es-border)] px-2 py-1.5">
            <div className="flex items-center gap-1 text-[10px] text-[var(--es-text-muted)]">
              <Shield className="h-2.5 w-2.5 text-cyan-400" /> Shields/Hull
            </div>
            <div className="font-semibold">
              {stats.shields}/{stats.hull}
            </div>
          </div>
        </div>
      </div>

      {subTab === 'outfitter' ? (
        <>
          {/* Category Filter */}
          <div className="flex flex-wrap gap-1.5">
            {(['system', 'power', 'engine', 'weapon'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                  category === cat
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                    : 'border-[var(--es-border)] text-[var(--es-text-muted)] hover:text-[var(--es-text)]'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          {/* Outfitter Catalog */}
          <div className="space-y-2">
            {filteredOutfits.map((outfit) => {
              const count = installedCounts.get(outfit.id) ?? 0;
              return (
                <div
                  key={outfit.id}
                  className="es-panel-soft rounded-lg p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 font-semibold">
                        <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                        <span>{outfit.name}</span>
                        {count > 0 && (
                          <span className="es-mono rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] text-cyan-300">
                            ×{count}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--es-text-muted)]">
                        {outfit.description}
                      </p>
                    </div>
                    <span className="es-mono shrink-0 font-bold text-amber-400">
                      {outfit.cost.toLocaleString()} cr
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="es-mono flex flex-wrap gap-2 text-[10px] text-[var(--es-text-muted)]">
                      <span>{outfit.outfitSpace}t space</span>
                      {outfit.energyGen > 0 && <span className="text-emerald-400">+{outfit.energyGen} MW</span>}
                      {outfit.energyUse > 0 && <span className="text-amber-300">-{outfit.energyUse} MW</span>}
                      {outfit.heatGen > 0 && <span>+{outfit.heatGen} heat</span>}
                      {outfit.coolingBonus > 0 && <span className="text-cyan-300">+{outfit.coolingBonus} cool</span>}
                      {outfit.cargoBonus > 0 && <span className="text-emerald-300">+{outfit.cargoBonus}t cargo</span>}
                      {outfit.fuelBonus > 0 && <span className="text-cyan-300">+{outfit.fuelBonus} fuel</span>}
                      {outfit.dps > 0 && <span className="text-rose-300">{outfit.dps} DPS</span>}
                    </div>

                    <div className="flex items-center gap-1">
                      {count > 0 && (
                        <button
                          type="button"
                          onClick={() => onRemoveOutfit(outfit.id)}
                          className="inline-flex items-center gap-1 rounded border border-amber-500/35 bg-amber-500/15 px-2 py-1 text-[11px] font-medium text-amber-300 hover:bg-amber-500/25"
                        >
                          <Minus className="h-3 w-3" /> Sell
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onInstallOutfit(outfit.id)}
                        className="inline-flex items-center gap-1 rounded bg-cyan-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-cyan-400"
                      >
                        <Plus className="h-3 w-3" /> Install
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Currently Installed Summary */}
          <div className="es-panel-soft rounded-lg p-3">
            <div className="mb-1.5 text-[11px] font-semibold text-[var(--es-text-muted)] uppercase">
              Installed Modules ({activeShip.outfits.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[...installedCounts.entries()].map(([id, qty]) => {
                const spec = OUTFIT_BY_ID[id];
                if (!spec) return null;
                return (
                  <span
                    key={id}
                    className="es-mono rounded border border-[var(--es-border)] px-2 py-0.5 text-[10px]"
                  >
                    {spec.name} ×{qty}
                  </span>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Owned Fleet */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold tracking-wider text-cyan-400 uppercase">
              Your Fleet
            </div>
            {state.fleet.map((ship) => {
              const hull = SHIP_BY_ID[ship.hullId];
              const isFlag = ship.uid === state.activeShipUid;
              return (
                <div
                  key={ship.uid}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                    isFlag
                      ? 'border-cyan-400/60 bg-cyan-500/10'
                      : 'border-[var(--es-border)] bg-[var(--es-bg-panel-soft)]'
                  }`}
                >
                  <div>
                    <div className="font-semibold">
                      {ship.name}{' '}
                      <span className="font-normal text-[var(--es-text-muted)]">
                        ({hull?.name ?? ship.hullId})
                      </span>
                    </div>
                    <div className="es-mono text-[10px] text-[var(--es-text-muted)]">
                      Fuel {ship.fuel} · Outfits {ship.outfits.length}
                    </div>
                  </div>
                  {isFlag ? (
                    <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                      FLAGSHIP
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectFlagship(ship.uid)}
                      className="rounded border border-cyan-500/40 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/15"
                    >
                      Set Flagship
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Shipyard Hull Catalog */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-wider text-amber-400 uppercase">
                Shipyard Catalog
              </span>
              {!sys?.hasShipyard && (
                <span className="text-[10px] text-amber-400">
                  No Shipyard at {sys?.planetName} — jump to Sol, Tarazed, or Achernar
                </span>
              )}
            </div>
            {SHIP_CATALOG.map((hull) => {
              const canAfford = state.credits >= hull.cost;
              return (
                <div key={hull.id} className="es-panel-soft rounded-lg p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold">
                        {hull.name}{' '}
                        <span className="text-[10px] font-normal text-cyan-400">· {hull.category}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--es-text-muted)]">{hull.description}</p>
                    </div>
                    <span className="es-mono shrink-0 font-bold text-amber-400">
                      {hull.cost.toLocaleString()} cr
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="es-mono flex flex-wrap gap-2 text-[10px] text-[var(--es-text-muted)]">
                      <span>Cargo {hull.cargoSpace}t</span>
                      <span>Fuel {hull.fuelCapacity}</span>
                      <span>Outfit {hull.outfitSpace}t</span>
                      <span>Bunks {hull.bunks}</span>
                      <span>Shields {hull.shields}</span>
                    </div>
                    <button
                      type="button"
                      disabled={!sys?.hasShipyard || !canAfford}
                      onClick={() => onBuyShip(hull.id)}
                      className="rounded-md bg-amber-500 px-3 py-1 text-[11px] font-semibold text-slate-950 transition hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400"
                    >
                      Commission
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
