import React, { useMemo } from 'react';
import { Briefcase, CheckCircle2, Compass, Sparkles, Trash2 } from 'lucide-react';
import {
  generateSystemJobs,
  getActiveMissions,
  getStarSystem,
  REGION_META,
  type JobOffer,
  type PilotProfileState,
} from '@/core/galaxy';

interface JobBoardPanelProps {
  readonly state: PilotProfileState;
  readonly onAcceptJob: (offer: JobOffer) => void;
  readonly onCompleteMission: (missionId: string) => void;
  readonly onAbandonMission: (missionId: string) => void;
  readonly onSelectSystem: (systemId: string) => void;
}

export const JobBoardPanel: React.FC<JobBoardPanelProps> = ({
  state,
  onAcceptJob,
  onCompleteMission,
  onAbandonMission,
  onSelectSystem,
}) => {
  const activeMissions = useMemo(() => getActiveMissions(state), [state]);
  const offers = useMemo(
    () => generateSystemJobs(state.currentSystemId, state.day),
    [state.currentSystemId, state.day],
  );
  const currentSys = getStarSystem(state.currentSystemId);

  return (
    <div className="flex flex-col gap-4 text-xs">
      {/* Active Mission Log */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-semibold tracking-wider text-cyan-400 uppercase">
            Active Mission Log ({activeMissions.length})
          </h3>
        </div>
        {activeMissions.length === 0 ? (
          <div className="es-panel-soft rounded-lg p-3 text-center text-[var(--es-text-muted)]">
            No active contracts. Accept a spaceport job below or consult the AI Astrogator.
          </div>
        ) : (
          <div className="space-y-2">
            {activeMissions.map((mission) => {
              const dest = getStarSystem(mission.destinationSystemId);
              const atDestination = mission.destinationSystemId === state.currentSystemId;
              return (
                <div
                  key={mission.id}
                  data-testid={`es-active-mission-${mission.id}`}
                  className={`rounded-lg border p-3 ${
                    atDestination
                      ? 'border-emerald-400/60 bg-emerald-500/10'
                      : 'border-[var(--es-border)] bg-[var(--es-bg-panel-soft)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 font-semibold">
                        {mission.source === 'ai-astrogator' && (
                          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                        )}
                        <span>{mission.title}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--es-text-muted)]">
                        {mission.patron} · Target: <strong className="text-[var(--es-text)]">{dest?.name ?? mission.destinationSystemId}</strong> ({dest?.planetName})
                      </div>
                    </div>
                    <span className="es-mono shrink-0 font-bold text-amber-400">
                      +{mission.rewardCredits.toLocaleString()} cr
                    </span>
                  </div>

                  {mission.narrativeHook && (
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--es-text-muted)]">
                      {mission.narrativeHook}
                    </p>
                  )}

                  {mission.tradeTip && (
                    <div className="mt-1.5 rounded bg-cyan-500/10 px-2 py-1 text-[10px] text-cyan-300">
                      Trade Tip: {mission.tradeTip}
                    </div>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="es-mono flex items-center gap-2 text-[10px] text-[var(--es-text-muted)]">
                      <span className="uppercase">{mission.kind}</span>
                      {mission.cargoTons > 0 && <span>· {mission.cargoTons}t cargo</span>}
                      {mission.passengers > 0 && <span>· {mission.passengers} pax</span>}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {atDestination ? (
                        <button
                          type="button"
                          onClick={() => onCompleteMission(mission.id)}
                          data-testid={`es-complete-mission-${mission.id}`}
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-emerald-400"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Deliver &amp; Collect
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectSystem(mission.destinationSystemId)}
                          className="inline-flex items-center gap-1 rounded-md border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/25"
                        >
                          <Compass className="h-3 w-3" /> Plot Route
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onAbandonMission(mission.id)}
                        title="Abandon mission"
                        aria-label={`Abandon ${mission.title}`}
                        className="rounded-md border border-rose-500/30 p-1 text-rose-400 hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Spaceport Job Board */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 font-semibold tracking-wider text-amber-400 uppercase">
            <Briefcase className="h-3.5 w-3.5" /> {currentSys?.planetName ?? 'Spaceport'} Job Board
          </h3>
        </div>
        <div className="space-y-2">
          {offers.map((offer) => {
            const dest = getStarSystem(offer.destinationSystemId);
            const alreadyTaken = state.missions.some((m) => m.id === offer.id);
            return (
              <div
                key={offer.id}
                className="es-panel-soft rounded-lg p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{offer.title}</div>
                    <div className="mt-0.5 text-[11px] text-[var(--es-text-muted)]">
                      {offer.patron} ·{' '}
                      <span className="text-[var(--es-text)]">{dest?.name}</span> ({offer.hops}{' '}
                      {offer.hops === 1 ? 'hop' : 'hops'})
                    </div>
                  </div>
                  <span className="es-mono shrink-0 font-bold text-amber-400">
                    {offer.rewardCredits.toLocaleString()} cr
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[var(--es-text-muted)]">{offer.description}</p>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className={`rounded px-1.5 py-0.5 font-medium ${REGION_META[offer.faction].badgeClass}`}>
                      +{offer.reputationBonus} {REGION_META[offer.faction].factionName}
                    </span>
                    {offer.cargoTons > 0 && <span className="es-mono text-[var(--es-text-muted)]">{offer.cargoTons}t</span>}
                    {offer.passengers > 0 && <span className="es-mono text-[var(--es-text-muted)]">{offer.passengers} bunks</span>}
                  </div>
                  <button
                    type="button"
                    disabled={alreadyTaken}
                    onClick={() => onAcceptJob(offer)}
                    className="rounded-md bg-cyan-500 px-3 py-1 text-[11px] font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-400"
                  >
                    {alreadyTaken ? 'Accepted' : 'Accept Job'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
