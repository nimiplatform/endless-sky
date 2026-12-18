import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  Coins,
  Compass,
  Fuel,
  Map as MapIcon,
  Navigation,
  Package,
  ScrollText,
  Sparkles,
  Store,
  Wrench,
} from 'lucide-react';
import {
  abandonMission,
  acceptJobOffer,
  acceptStoryMission,
  buyCommodity,
  buyShip,
  completeMission,
  computeShipStats,
  createInitialPilotState,
  executeHyperspaceJump,
  getActiveMissions,
  getActiveShip,
  getStarSystem,
  getUsedCargoTons,
  installOutfit,
  refuelActiveShip,
  REGION_META,
  removeOutfit,
  sellCommodity,
  setActiveFlagship,
  STAR_SYSTEMS,
  type ActionResult,
  type CommodityId,
  type JobOffer,
  type PilotProfileState,
} from '@/core/galaxy';
import { loadPilotProfile, savePilotProfile } from '@/core/storage';
import type { AiAstrogatorContract } from '@/nimi/navigator';
import { attachPilotIntegrationProvider } from '@/nimi/pilot-provider';
import {
  attachPassiveNimiLifecycle,
  type NimiShellElement,
  type RequireRuntimeFn,
} from '@/nimi/runtime';
import { AiAstrogatorDrawer } from '@/components/AiAstrogatorDrawer';
import { JobBoardPanel } from '@/components/JobBoardPanel';
import { MarketPanel } from '@/components/MarketPanel';
import { PilotLogPanel } from '@/components/PilotLogPanel';
import { ShipyardOutfitterPanel } from '@/components/ShipyardOutfitterPanel';
import { SpaceflightCanvas } from '@/components/SpaceflightCanvas';
import { StarMapViewport } from '@/components/StarMapViewport';

type ViewportMode = 'starmap' | 'flight';
type DeckTab = 'market' | 'jobs' | 'shipyard' | 'log';

export interface AppProps {
  readonly initialState?: PilotProfileState;
  readonly requireRuntimeFn?: RequireRuntimeFn;
  readonly shell?: NimiShellElement | null;
}

export const App: React.FC<AppProps> = ({ initialState, requireRuntimeFn, shell }) => {
  const [pilotState, setPilotState] = useState<PilotProfileState>(
    () => initialState ?? loadPilotProfile(),
  );
  const [viewportMode, setViewportMode] = useState<ViewportMode>('starmap');
  const [deckTab, setDeckTab] = useState<DeckTab>('jobs');
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{
    readonly tone: 'info' | 'error';
    readonly text: string;
  } | null>(null);

  const stateRef = useRef<PilotProfileState>(pilotState);
  useEffect(() => {
    stateRef.current = pilotState;
    savePilotProfile(pilotState);
  }, [pilotState]);

  // Passive Nimi lifecycle & cross-app pilot integration provider (zero startup prompts)
  useEffect(() => {
    const detachLifecycle = attachPassiveNimiLifecycle({
      shell,
      onTransientDisconnect: () => {
        // Retain all local pilot credits, ships, cargo, and missions untouched.
      },
    });
    const detachProvider = attachPilotIntegrationProvider({
      shell,
      store: { readState: () => stateRef.current },
    });
    return () => {
      detachProvider();
      detachLifecycle();
    };
  }, [shell]);

  const applyAction = useCallback((result: ActionResult) => {
    setPilotState(result.state);
    setStatusNotice({
      tone: result.ok ? 'info' : 'error',
      text: result.message,
    });
  }, []);

  const handleSelectSystem = useCallback((systemId: string) => {
    setPilotState((prev) => ({ ...prev, selectedSystemId: systemId }));
  }, []);

  const handleJumpToSystem = useCallback(
    (systemId: string) => {
      applyAction(executeHyperspaceJump(stateRef.current, systemId));
    },
    [applyAction],
  );

  const handleRefuel = useCallback(() => {
    applyAction(refuelActiveShip(stateRef.current));
  }, [applyAction]);

  const handleBuyCommodity = useCallback(
    (commodity: CommodityId, tons: number) => {
      applyAction(buyCommodity(stateRef.current, commodity, tons));
    },
    [applyAction],
  );

  const handleSellCommodity = useCallback(
    (commodity: CommodityId, tons: number) => {
      applyAction(sellCommodity(stateRef.current, commodity, tons));
    },
    [applyAction],
  );

  const handleAcceptJob = useCallback(
    (offer: JobOffer) => {
      applyAction(acceptJobOffer(stateRef.current, offer));
    },
    [applyAction],
  );

  const handleCompleteMission = useCallback(
    (missionId: string) => {
      applyAction(completeMission(stateRef.current, missionId));
    },
    [applyAction],
  );

  const handleAbandonMission = useCallback(
    (missionId: string) => {
      applyAction(abandonMission(stateRef.current, missionId));
    },
    [applyAction],
  );

  const handleInstallOutfit = useCallback(
    (outfitId: string) => {
      applyAction(installOutfit(stateRef.current, outfitId));
    },
    [applyAction],
  );

  const handleRemoveOutfit = useCallback(
    (outfitId: string) => {
      applyAction(removeOutfit(stateRef.current, outfitId));
    },
    [applyAction],
  );

  const handleBuyShip = useCallback(
    (hullId: string) => {
      applyAction(buyShip(stateRef.current, hullId));
    },
    [applyAction],
  );

  const handleSelectFlagship = useCallback(
    (shipUid: string) => {
      applyAction(setActiveFlagship(stateRef.current, shipUid));
    },
    [applyAction],
  );

  const handleAcceptAiContract = useCallback(
    (contract: AiAstrogatorContract) => {
      const result = acceptStoryMission(stateRef.current, {
        title: contract.missionTitle,
        patron: contract.patron,
        originSystemId: contract.originSystemId,
        destinationSystemId: contract.destinationSystemId,
        cargoTons: contract.cargoTons,
        rewardCredits: contract.rewardCredits,
        narrativeHook: contract.narrativeHook,
        tradeTip: contract.tradeTip,
      });
      applyAction(result);
      setDeckTab('jobs');
    },
    [applyAction],
  );

  const handleDockAtPlanet = useCallback(() => {
    setPilotState((prev) => {
      if (prev.docked) return prev;
      const sys = getStarSystem(prev.currentSystemId);
      const ship = getActiveShip(prev);
      const stats = computeShipStats(ship, getUsedCargoTons(prev));
      // Autopilot docking tops up a modest free orbital fuel reserve up to max
      const nextFleet = prev.fleet.map((s) =>
        s.uid === ship.uid ? { ...s, fuel: stats.fuelCapacity } : s,
      );
      return {
        ...prev,
        docked: true,
        fleet: nextFleet,
        log: [
          {
            id: `log-dock-${prev.day}-${prev.log.length + 1}`,
            day: prev.day,
            systemName: sys?.name ?? prev.currentSystemId,
            text: `Autopilot docked at ${sys?.planetName ?? 'Spaceport'} and refueled hyperspace tanks.`,
          },
          ...prev.log,
        ].slice(0, 40),
      };
    });
    setStatusNotice({ tone: 'info', text: 'Docked cleanly at spaceport. Hyperspace tanks refueled.' });
  }, []);

  const handleUndock = useCallback(() => {
    setPilotState((prev) => (prev.docked ? { ...prev, docked: false } : prev));
  }, []);

  const handlePirateBounty = useCallback((credits: number) => {
    setPilotState((prev) => {
      const sys = getStarSystem(prev.currentSystemId);
      return {
        ...prev,
        credits: prev.credits + credits,
        log: [
          {
            id: `log-bounty-${prev.day}-${prev.log.length + 1}`,
            day: prev.day,
            systemName: sys?.name ?? prev.currentSystemId,
            text: `Neutralized raider drone in ${sys?.name ?? 'orbit'} (+${credits.toLocaleString()} cr salvage bounty).`,
          },
          ...prev.log,
        ].slice(0, 40),
      };
    });
    setStatusNotice({
      tone: 'info',
      text: `Pirate drone destroyed! Collected +${credits.toLocaleString()} cr salvage bounty.`,
    });
  }, []);

  const currentSys = getStarSystem(pilotState.currentSystemId) ?? STAR_SYSTEMS[0]!;
  const activeShip = getActiveShip(pilotState);
  const usedCargo = getUsedCargoTons(pilotState);
  const shipStats = useMemo(
    () => computeShipStats(activeShip, usedCargo),
    [activeShip, usedCargo],
  );
  const activeMissionCount = useMemo(() => getActiveMissions(pilotState).length, [pilotState]);

  return (
    <div className="flex h-full min-h-screen flex-col bg-[var(--es-bg)] text-[var(--es-text)]">
      {/* Top Starship Bridge Toolbar — Zero permanent Nimi chrome */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--es-border)] bg-[var(--es-bg-elevated)] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/40 bg-[#070a12] text-cyan-400">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-wide">ENDLESS SKY</h1>
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${REGION_META[currentSys.region].badgeClass}`}>
                {currentSys.name} · {currentSys.planetName}
              </span>
            </div>
            <div className="es-mono text-[11px] text-[var(--es-text-muted)]">
              {pilotState.pilotName} · {activeShip.name} ({shipStats.hullSpec.name}) · Day {pilotState.day}
            </div>
          </div>
        </div>

        {/* Live Telemetry Readouts + On-Demand AI Astrogator Trigger */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="es-panel-soft es-mono flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs">
            <Coins className="h-3.5 w-3.5 text-amber-400" />
            <span data-testid="es-credits-readout" className="font-bold text-amber-400">
              {pilotState.credits.toLocaleString()} cr
            </span>
          </div>

          <div className="es-panel-soft es-mono hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs md:flex">
            <Fuel className="h-3.5 w-3.5 text-cyan-400" />
            <span>
              {activeShip.fuel}/{shipStats.fuelCapacity}
            </span>
          </div>

          <div className="es-panel-soft es-mono hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs md:flex">
            <Package className="h-3.5 w-3.5 text-emerald-400" />
            <span>
              {usedCargo}/{shipStats.cargoSpace}t
            </span>
          </div>

          <div className="es-panel-soft es-mono flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs">
            <Briefcase className="h-3.5 w-3.5 text-cyan-400" />
            <span>Missions:</span>
            <strong data-testid="es-mission-count" className="text-cyan-400">
              {activeMissionCount}
            </strong>
          </div>

          <button
            type="button"
            data-testid="es-open-ai-btn"
            onClick={() => setAiDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-400 transition hover:bg-amber-500/25"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Astrogator
          </button>
        </div>
      </header>

      {/* Main Two-Column Bridge Workspace */}
      <main className="grid flex-1 grid-cols-1 gap-3 overflow-hidden p-3 lg:grid-cols-12">
        {/* Left Viewport: Interactive 18-System Star Map or 2D Spaceflight Mini-Stage */}
        <section className="flex min-h-[420px] flex-col gap-2 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-[var(--es-border)] bg-[var(--es-bg-elevated)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewportMode('starmap')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition ${
                  viewportMode === 'starmap'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-[var(--es-text-muted)] hover:text-[var(--es-text)]'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" /> Star Map
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('flight')}
                data-testid="es-open-flight-btn"
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition ${
                  viewportMode === 'flight'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-[var(--es-text-muted)] hover:text-[var(--es-text)]'
                }`}
              >
                <Navigation className="h-3.5 w-3.5" /> 2D Flight Stage
              </button>
            </div>

            {statusNotice && (
              <div
                role="status"
                className={`max-w-[60%] truncate rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                  statusNotice.tone === 'error'
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                    : 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300'
                }`}
              >
                {statusNotice.text}
              </div>
            )}
          </div>

          <div className="min-h-0 flex-1">
            {viewportMode === 'starmap' ? (
              <StarMapViewport
                state={pilotState}
                onSelectSystem={handleSelectSystem}
                onJumpToSystem={handleJumpToSystem}
                onRefuel={handleRefuel}
              />
            ) : (
              <SpaceflightCanvas
                state={pilotState}
                onDockAtPlanet={handleDockAtPlanet}
                onUndock={handleUndock}
                onPirateBounty={handlePirateBounty}
              />
            )}
          </div>
        </section>

        {/* Right Command Console: Market, Job Board, Shipyard & Outfitter, Pilot Log */}
        <section className="es-panel flex min-h-[420px] flex-col overflow-hidden rounded-xl lg:col-span-5">
          <nav
            aria-label="Spaceport command stations"
            className="grid grid-cols-4 border-b border-[var(--es-border)] bg-[var(--es-bg-elevated)] text-xs"
          >
            {(
              [
                { id: 'jobs', label: 'Jobs', icon: Briefcase },
                { id: 'market', label: 'Market', icon: Store },
                { id: 'shipyard', label: 'Outfitter', icon: Wrench },
                { id: 'log', label: 'Pilot Log', icon: ScrollText },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                data-testid={`es-tab-${id}`}
                onClick={() => setDeckTab(id)}
                className={`flex items-center justify-center gap-1.5 border-b-2 py-2.5 font-semibold transition ${
                  deckTab === id
                    ? 'border-cyan-400 bg-[var(--es-bg-panel)] text-cyan-400'
                    : 'border-transparent text-[var(--es-text-muted)] hover:text-[var(--es-text)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="flex-1 overflow-y-auto p-3.5">
            {deckTab === 'jobs' && (
              <JobBoardPanel
                state={pilotState}
                onAcceptJob={handleAcceptJob}
                onCompleteMission={handleCompleteMission}
                onAbandonMission={handleAbandonMission}
                onSelectSystem={(sysId) => {
                  handleSelectSystem(sysId);
                  setViewportMode('starmap');
                }}
              />
            )}
            {deckTab === 'market' && (
              <MarketPanel
                state={pilotState}
                onBuy={handleBuyCommodity}
                onSell={handleSellCommodity}
                onSelectSystem={(sysId) => {
                  handleSelectSystem(sysId);
                  setViewportMode('starmap');
                }}
              />
            )}
            {deckTab === 'shipyard' && (
              <ShipyardOutfitterPanel
                state={pilotState}
                onInstallOutfit={handleInstallOutfit}
                onRemoveOutfit={handleRemoveOutfit}
                onBuyShip={handleBuyShip}
                onSelectFlagship={handleSelectFlagship}
              />
            )}
            {deckTab === 'log' && (
              <PilotLogPanel
                state={pilotState}
                onRenamePilot={(name) =>
                  setPilotState((prev) => ({ ...prev, pilotName: name }))
                }
                onImportPilot={(imported) => {
                  setPilotState(imported);
                  setStatusNotice({
                    tone: 'info',
                    text: `Loaded pilot profile for ${imported.pilotName}.`,
                  });
                }}
                onResetPilot={() => {
                  setPilotState(createInitialPilotState());
                  setStatusNotice({
                    tone: 'info',
                    text: 'Initialized fresh pilot profile in Sol.',
                  });
                }}
              />
            )}
          </div>
        </section>
      </main>

      {/* On-Demand AI Astrogator & Spaceport Bar Drawer */}
      <AiAstrogatorDrawer
        open={aiDrawerOpen}
        state={pilotState}
        onClose={() => setAiDrawerOpen(false)}
        onAcceptContract={handleAcceptAiContract}
        requireRuntimeFn={requireRuntimeFn}
      />
    </div>
  );
};

export default App;
