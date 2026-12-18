import React, { useMemo } from 'react';
import { ArrowRight, Package, TrendingUp } from 'lucide-react';
import {
  COMMODITIES,
  findTopTradeRoutesFrom,
  getCargoUnrealizedPnl,
  getFreeCargoTons,
  getStarSystem,
  getSystemMarketPrices,
  STAR_SYSTEMS,
  type CommodityId,
  type PilotProfileState,
} from '@/core/galaxy';

interface MarketPanelProps {
  readonly state: PilotProfileState;
  readonly onBuy: (commodity: CommodityId, tons: number) => void;
  readonly onSell: (commodity: CommodityId, tons: number) => void;
  readonly onSelectSystem: (systemId: string) => void;
}

export const MarketPanel: React.FC<MarketPanelProps> = ({
  state,
  onBuy,
  onSell,
  onSelectSystem,
}) => {
  const sys = getStarSystem(state.currentSystemId) ?? STAR_SYSTEMS[0]!;
  const prices = useMemo(
    () => getSystemMarketPrices(sys.id, state.day),
    [sys.id, state.day],
  );

  const galaxyAvg = useMemo(() => {
    const sums = {} as Record<CommodityId, number>;
    for (const c of COMMODITIES) sums[c] = 0;
    for (const s of STAR_SYSTEMS) {
      const p = getSystemMarketPrices(s.id, state.day);
      for (const c of COMMODITIES) sums[c] += p[c];
    }
    const avg = {} as Record<CommodityId, number>;
    for (const c of COMMODITIES) avg[c] = Math.round(sums[c] / STAR_SYSTEMS.length);
    return avg;
  }, [state.day]);

  const topRoutes = useMemo(
    () => findTopTradeRoutesFrom(sys.id, state.day, 3),
    [sys.id, state.day],
  );

  const freeCargo = getFreeCargoTons(state);
  const unrealizedPnl = getCargoUnrealizedPnl(state);

  return (
    <div className="flex flex-col gap-3">
      {/* Cargo & P/L Strip */}
      <div className="es-panel-soft grid grid-cols-3 gap-2 rounded-lg p-2.5 text-xs">
        <div>
          <div className="text-[10px] tracking-wide text-[var(--es-text-muted)] uppercase">Free Hold</div>
          <div className="es-mono mt-0.5 text-sm font-semibold">{freeCargo} t</div>
        </div>
        <div>
          <div className="text-[10px] tracking-wide text-[var(--es-text-muted)] uppercase">Hold P/L</div>
          <div
            className={`es-mono mt-0.5 text-sm font-semibold ${
              unrealizedPnl > 0
                ? 'text-emerald-400'
                : unrealizedPnl < 0
                  ? 'text-rose-400'
                  : 'text-[var(--es-text)]'
            }`}
          >
            {unrealizedPnl >= 0 ? `+${unrealizedPnl.toLocaleString()}` : unrealizedPnl.toLocaleString()} cr
          </div>
        </div>
        <div>
          <div className="text-[10px] tracking-wide text-[var(--es-text-muted)] uppercase">Lifetime P/L</div>
          <div
            className={`es-mono mt-0.5 text-sm font-semibold ${
              state.lifetimeTradeProfit >= 0 ? 'text-cyan-400' : 'text-rose-400'
            }`}
          >
            {state.lifetimeTradeProfit >= 0
              ? `+${state.lifetimeTradeProfit.toLocaleString()}`
              : state.lifetimeTradeProfit.toLocaleString()}{' '}
            cr
          </div>
        </div>
      </div>

      {/* Commodity Trading Table */}
      <div className="space-y-2">
        {COMMODITIES.map((commodity) => {
          const price = prices[commodity];
          const avg = galaxyAvg[commodity];
          const diffPct = Math.round(((price - avg) / avg) * 100);
          const lot = state.cargo.find((c) => c.commodity === commodity);
          const held = lot?.tons ?? 0;
          const lotPnl = lot ? Math.round((price - lot.avgUnitCost) * lot.tons) : 0;
          const maxAffordable = Math.min(freeCargo, Math.floor(state.credits / price));

          return (
            <div
              key={commodity}
              className="es-panel-soft flex flex-col gap-2 rounded-lg px-3 py-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Package className="h-3.5 w-3.5 text-cyan-400" />
                  <span className="font-semibold">{commodity}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      diffPct <= -10
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : diffPct >= 10
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-500/20 text-[var(--es-text-muted)]'
                    }`}
                  >
                    {diffPct <= -10 ? `LOW ${diffPct}%` : diffPct >= 10 ? `HIGH +${diffPct}%` : 'AVG'}
                  </span>
                </div>
                <div className="es-mono font-bold text-amber-400">{price.toLocaleString()} cr/t</div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="es-mono text-[11px] text-[var(--es-text-muted)]">
                  {held > 0 ? (
                    <>
                      Hold: <strong className="text-[var(--es-text)]">{held}t</strong> @{' '}
                      {Math.round(lot!.avgUnitCost)} cr{' '}
                      <span className={lotPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        ({lotPnl >= 0 ? `+${lotPnl}` : lotPnl})
                      </span>
                    </>
                  ) : (
                    <span>Hold: 0t · Galaxy avg {avg} cr</span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={maxAffordable < 1}
                    onClick={() => onBuy(commodity, 1)}
                    className="rounded border border-cyan-500/35 bg-cyan-500/15 px-2 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/25 disabled:opacity-35"
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    disabled={maxAffordable < 5}
                    onClick={() => onBuy(commodity, 5)}
                    className="rounded border border-cyan-500/35 bg-cyan-500/15 px-2 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/25 disabled:opacity-35"
                  >
                    +5
                  </button>
                  <button
                    type="button"
                    disabled={maxAffordable < 1}
                    onClick={() => onBuy(commodity, maxAffordable)}
                    className="rounded border border-cyan-500/35 bg-cyan-500/20 px-2 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/30 disabled:opacity-35"
                  >
                    Max
                  </button>
                  <button
                    type="button"
                    disabled={held < 1}
                    onClick={() => onSell(commodity, held)}
                    className="rounded border border-amber-500/35 bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/25 disabled:opacity-35"
                  >
                    Sell All
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Arbitrage Intel */}
      {topRoutes.length > 0 && (
        <div className="es-panel-soft rounded-lg p-3 text-xs">
          <div className="mb-2 flex items-center gap-1.5 font-semibold text-cyan-400">
            <TrendingUp className="h-3.5 w-3.5" /> Top Trade Spreads from {sys.name}
          </div>
          <div className="space-y-1.5">
            {topRoutes.map((route) => (
              <div
                key={`${route.commodity}-${route.toSystemId}`}
                className="flex items-center justify-between gap-2 rounded border border-[var(--es-border)] px-2.5 py-1.5"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium">
                    {route.commodity} → {route.toSystemName}
                  </div>
                  <div className="es-mono text-[10px] text-emerald-400">
                    +{route.profitPerTon} cr/t ({route.hops} {route.hops === 1 ? 'jump' : 'jumps'})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSystem(route.toSystemId)}
                  className="inline-flex shrink-0 items-center gap-1 rounded bg-cyan-500/15 px-2 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/25"
                >
                  Plot <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
