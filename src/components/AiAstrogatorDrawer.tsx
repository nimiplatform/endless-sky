import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Compass, Loader2, Sparkles, X } from 'lucide-react';
import {
  computeShipStats,
  getActiveShip,
  getFreeCargoTons,
  getStarSystem,
  getUsedCargoTons,
  type PilotProfileState,
} from '@/core/galaxy';
import {
  generateAstrogatorContract,
  SAMPLE_NAVIGATOR_PROMPT,
  SHIP_NAVIGATOR_SLOT_ID,
  type AiAstrogatorContract,
} from '@/nimi/navigator';
import type { RequireRuntimeFn } from '@/nimi/runtime';

interface AiAstrogatorDrawerProps {
  readonly open: boolean;
  readonly state: PilotProfileState;
  readonly onClose: () => void;
  readonly onAcceptContract: (contract: AiAstrogatorContract) => void;
  readonly requireRuntimeFn?: RequireRuntimeFn;
}

export const AiAstrogatorDrawer: React.FC<AiAstrogatorDrawerProps> = ({
  open,
  state,
  onClose,
  onAcceptContract,
  requireRuntimeFn,
}) => {
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [contract, setContract] = useState<AiAstrogatorContract | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [acceptedNotice, setAcceptedNotice] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  if (!open) return null;

  const currentSys = getStarSystem(state.currentSystemId);
  const ship = getActiveShip(state);
  const stats = computeShipStats(ship, getUsedCargoTons(state));
  const freeCargo = getFreeCargoTons(state);

  const handleSamplePrompt = () => {
    setPrompt(SAMPLE_NAVIGATOR_PROMPT);
    setErrorMessage(null);
  };

  const handleGenerate = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      setErrorMessage('Enter a navigation request or click Sample Brief to generate a contract.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setGenerating(true);
    setErrorMessage(null);
    setAcceptedNotice(null);
    setContract(null);
    setStreamingText('');

    const outcome = await generateAstrogatorContract({
      prompt: trimmed,
      state,
      signal: controller.signal,
      onDelta: (_delta, accumulated) => setStreamingText(accumulated),
      requireRuntimeFn,
    });

    if (abortRef.current === controller) {
      abortRef.current = null;
    }
    setGenerating(false);

    if (outcome.status === 'completed') {
      setContract(outcome.contract);
      setStreamingText('');
      setErrorMessage(null);
    } else if (outcome.status === 'connection-required') {
      // `<nimi-shell>` slides out Nimi Center contextual guidance cleanly; no redundant error toast.
      setStreamingText('');
    } else if (outcome.status === 'cancelled') {
      setStreamingText('');
    } else if (outcome.status === 'failed') {
      setErrorMessage(outcome.message);
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setGenerating(false);
  };

  const handleAccept = () => {
    if (!contract) return;
    onAcceptContract(contract);
    setAcceptedNotice(`Accepted "${contract.missionTitle}" into your Mission Log.`);
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/55 backdrop-blur-[2px]">
      <aside
        data-testid="es-ai-drawer"
        aria-label="AI Astrogator and Spaceport Bar"
        className="flex h-full w-full max-w-md flex-col border-l border-cyan-500/30 bg-[var(--es-bg-elevated)] text-[var(--es-text)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--es-border)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <div>
              <h2 className="text-sm font-bold">AI Astrogator &amp; Spaceport Bar</h2>
              <p className="text-[11px] text-[var(--es-text-muted)]">
                On-demand story contracts &amp; grounded trade route briefs
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Astrogator"
            className="rounded-lg p-1.5 text-[var(--es-text-muted)] hover:bg-[var(--es-bg-panel-soft)] hover:text-[var(--es-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 text-xs">
          {/* Model Selector — ONLY mounted inside this on-demand AI drawer */}
          <div className="es-panel-soft flex items-center justify-between gap-2 rounded-lg px-3 py-2">
            <span className="text-[11px] font-medium text-[var(--es-text-muted)]">Astrogator Model</span>
            <nimi-model-pill slot-id={SHIP_NAVIGATOR_SLOT_ID}></nimi-model-pill>
          </div>

          {/* Grounded Telemetry Snapshot */}
          <div className="es-mono grid grid-cols-2 gap-2 rounded-lg border border-[var(--es-border)] bg-[var(--es-bg-panel)] p-2.5 text-[11px]">
            <div>
              <span className="text-[var(--es-text-muted)]">PORT: </span>
              <strong className="text-cyan-400">{currentSys?.name ?? state.currentSystemId}</strong>
            </div>
            <div>
              <span className="text-[var(--es-text-muted)]">HOLD: </span>
              <strong>{freeCargo}t free</strong>
            </div>
            <div>
              <span className="text-[var(--es-text-muted)]">FUEL: </span>
              <strong>
                {ship.fuel}/{stats.fuelCapacity}
              </strong>
            </div>
            <div>
              <span className="text-[var(--es-text-muted)]">CREDITS: </span>
              <strong className="text-amber-400">{state.credits.toLocaleString()}</strong>
            </div>
          </div>

          {/* Prompt Controls */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label htmlFor="es-ai-prompt-input" className="font-semibold text-[var(--es-text)]">
                Spaceport Request
              </label>
              <button
                type="button"
                data-testid="es-ai-sample-btn"
                onClick={handleSamplePrompt}
                className="rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2 py-1 text-[11px] font-medium text-cyan-400 hover:bg-cyan-500/20"
              >
                Sample Brief
              </button>
            </div>
            <textarea
              id="es-ai-prompt-input"
              data-testid="es-ai-input"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask for a profitable multi-hop trade route or spaceport bar story contract..."
              className="w-full resize-none rounded-lg border border-[var(--es-border)] bg-[var(--es-bg)] p-2.5 text-xs text-[var(--es-text)] outline-none focus:border-cyan-400"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="es-ai-generate-btn"
                disabled={generating}
                onClick={() => {
                  void handleGenerate();
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-sm shadow-cyan-500/25 transition hover:bg-cyan-400 disabled:opacity-60"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Plotting Route...
                  </>
                ) : (
                  <>
                    <Compass className="h-3.5 w-3.5" /> Generate Mission &amp; Trade Brief
                  </>
                )}
              </button>
              {generating && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div
              data-testid="es-ai-error"
              role="alert"
              className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300"
            >
              {errorMessage}
            </div>
          )}

          {/* Streaming Progress */}
          {generating && streamingText && (
            <div className="es-mono max-h-36 overflow-y-auto rounded-lg border border-cyan-500/25 bg-[var(--es-bg)] p-2.5 text-[11px] whitespace-pre-wrap text-cyan-300">
              {streamingText}
            </div>
          )}

          {/* Parsed Structured Contract Card */}
          {contract && (
            <div className="rounded-xl border border-amber-400/40 bg-[var(--es-bg-panel)] p-3.5 shadow-md">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-semibold tracking-wider text-amber-400 uppercase">
                    AI-Generated Spaceport Contract
                  </div>
                  <h3 className="mt-0.5 text-sm font-bold text-[var(--es-text)]">
                    {contract.missionTitle}
                  </h3>
                  <div className="text-[11px] text-[var(--es-text-muted)]">Patron: {contract.patron}</div>
                </div>
                <span className="es-mono shrink-0 rounded bg-amber-500/20 px-2 py-1 text-xs font-bold text-amber-300">
                  +{contract.rewardCredits.toLocaleString()} cr
                </span>
              </div>

              <div className="es-mono mt-2.5 flex flex-wrap gap-2 text-[11px]">
                <span className="rounded border border-[var(--es-border)] px-2 py-0.5">
                  {contract.originSystem} → {contract.destinationSystem} ({contract.hops}{' '}
                  {contract.hops === 1 ? 'hop' : 'hops'})
                </span>
                <span className="rounded border border-[var(--es-border)] px-2 py-0.5">
                  Cargo: {contract.cargoTons}t
                </span>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-[var(--es-text)]">
                {contract.narrativeHook}
              </p>

              <div className="mt-2.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-2.5 text-[11px] text-cyan-300">
                <strong className="uppercase">Trade Route Brief:</strong> {contract.tradeTip}
              </div>

              <button
                type="button"
                data-testid="es-ai-accept-btn"
                onClick={handleAccept}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <CheckCircle2 className="h-4 w-4" /> Accept Contract into Mission Log
              </button>

              {acceptedNotice && (
                <p className="mt-2 text-center text-[11px] font-medium text-emerald-400">
                  {acceptedNotice}
                </p>
              )}
            </div>
          )}

          <p className="mt-auto pt-2 text-[10px] leading-relaxed text-[var(--es-text-muted)]">
            AI outputs come from your selected Nimi model. Review jump fuel cost and cargo tonnage before departing.
          </p>
        </div>
      </aside>
    </div>
  );
};
