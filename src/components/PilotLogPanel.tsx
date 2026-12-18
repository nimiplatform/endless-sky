import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Upload, User } from 'lucide-react';
import { REGION_META, type PilotProfileState, type RegionId } from '@/core/galaxy';
import { exportPilotProfileJson, parseImportedPilotProfileJson } from '@/core/storage';

interface PilotLogPanelProps {
  readonly state: PilotProfileState;
  readonly onRenamePilot: (name: string) => void;
  readonly onImportPilot: (nextState: PilotProfileState) => void;
  readonly onResetPilot: () => void;
}

export const PilotLogPanel: React.FC<PilotLogPanelProps> = ({
  state,
  onRenamePilot,
  onImportPilot,
  onResetPilot,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [nameDraft, setNameDraft] = useState(state.pilotName);
  const [importError, setImportError] = useState<string | null>(null);

  const completedCount = state.missions.filter((m) => m.status === 'completed').length;

  const handleExport = () => {
    const json = exportPilotProfileJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.pilotName.toLowerCase().replace(/[^a-z0-9]+/gu, '-') || 'pilot'}.es-pilot.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImportError(null);
    const text = await file.text();
    const parsed = parseImportedPilotProfileJson(text);
    if (!parsed.ok) {
      setImportError(parsed.error);
      return;
    }
    setNameDraft(parsed.state.pilotName);
    onImportPilot(parsed.state);
  };

  return (
    <div className="flex flex-col gap-3 text-xs">
      {/* Pilot Identity */}
      <div className="es-panel-soft rounded-lg p-3">
        <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-cyan-400 uppercase">
          <User className="h-3.5 w-3.5" /> Captain Callsign
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            maxLength={48}
            className="flex-1 rounded-md border border-[var(--es-border)] bg-[var(--es-bg)] px-2.5 py-1.5 text-xs text-[var(--es-text)] outline-none focus:border-cyan-400"
          />
          <button
            type="button"
            onClick={() => {
              if (nameDraft.trim()) onRenamePilot(nameDraft.trim());
            }}
            className="rounded-md bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Save
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/25"
          >
            <Download className="h-3.5 w-3.5" /> Export Pilot JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/35 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-medium text-amber-300 hover:bg-amber-500/25"
          >
            <Upload className="h-3.5 w-3.5" /> Import JSON
          </button>
          <button
            type="button"
            onClick={onResetPilot}
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/35 px-2.5 py-1.5 text-[11px] font-medium text-rose-300 hover:bg-rose-500/15"
          >
            <RotateCcw className="h-3.5 w-3.5" /> New Pilot
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              void handleFileSelected(e);
            }}
          />
        </div>
        {importError && (
          <p className="mt-2 rounded bg-rose-500/15 px-2.5 py-1.5 text-[11px] text-rose-300">
            {importError}
          </p>
        )}
      </div>

      {/* Faction Reputation */}
      <div className="es-panel-soft rounded-lg p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-semibold tracking-wider text-cyan-400 uppercase">Faction Standing</span>
          <span className="es-mono text-[11px] text-[var(--es-text-muted)]">
            {completedCount} completed · Day {state.day}
          </span>
        </div>
        <div className="space-y-2">
          {(['republic-core', 'free-worlds', 'syndicate-frontier'] as readonly RegionId[]).map(
            (regionId) => {
              const score = state.reputation[regionId] ?? 0;
              const pct = Math.max(5, Math.min(100, score));
              return (
                <div key={regionId}>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span>{REGION_META[regionId].name}</span>
                    <span className="es-mono font-semibold">{score} rep</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: REGION_META[regionId].color }}
                    />
                  </div>
                </div>
              );
            },
          )}
        </div>
      </div>

      {/* Flight Log */}
      <div className="es-panel-soft rounded-lg p-3">
        <div className="mb-2 font-semibold tracking-wider text-amber-400 uppercase">
          Ship&apos;s Flight Log
        </div>
        <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
          {state.log.map((entry) => (
            <div
              key={entry.id}
              className="rounded border border-[var(--es-border)] px-2.5 py-1.5 text-[11px]"
            >
              <div className="es-mono text-[10px] text-cyan-400">
                Day {entry.day} · {entry.systemName}
              </div>
              <div className="mt-0.5 text-[var(--es-text)]">{entry.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
