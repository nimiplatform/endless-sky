import type {
  NimiLocalAppTextMessage,
  NimiLocalAppTextTurnEvent,
  NimiLocalAppTextTurnInput,
} from '@nimiplatform/sdk/app';
import {
  computeShipStats,
  findHyperspacePath,
  findTopTradeRoutesFrom,
  getActiveMissions,
  getActiveShip,
  getFreeCargoTons,
  getStarSystem,
  getSystemMarketPrices,
  getUsedCargoTons,
  REGION_META,
  resolveStarSystemByNameOrId,
  STAR_SYSTEMS,
  type PilotProfileState,
} from '@/core/galaxy';
import {
  isNimiConnectionRequiredResult,
  registerActiveNimiOperation,
  requireNimiRuntime,
  type NimiRequireRuntimeBlockedResult,
  type RequireRuntimeFn,
} from './runtime';

export const SHIP_NAVIGATOR_SLOT_ID = 'ship_navigator';
export const SHIP_NAVIGATOR_MAX_TOKENS = 2048;

export const SAMPLE_NAVIGATOR_PROMPT =
  'Scout a profitable trade route from my current starport and pitch a compelling spaceport bar contract tailored to my ship cargo hold and fuel range.';

export interface AiAstrogatorContract {
  readonly missionTitle: string;
  readonly patron: string;
  readonly originSystem: string;
  readonly originSystemId: string;
  readonly destinationSystem: string;
  readonly destinationSystemId: string;
  readonly cargoTons: number;
  readonly rewardCredits: number;
  readonly narrativeHook: string;
  readonly tradeTip: string;
  readonly hops: number;
}

export type AstrogatorOutcome =
  | {
      readonly status: 'completed';
      readonly contract: AiAstrogatorContract;
      readonly rawText: string;
    }
  | { readonly status: 'cancelled'; readonly partialText: string }
  | { readonly status: 'connection-required'; readonly blocked: NimiRequireRuntimeBlockedResult }
  | { readonly status: 'failed'; readonly message: string; readonly partialText: string };

/**
 * Extracts a JSON object from fenced ```json ... ``` blocks or balanced JSON braces.
 */
export function extractJsonObjectFromText(rawText: string): string | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/giu;
  let match: RegExpExecArray | null;
  while ((match = fenceRegex.exec(trimmed)) !== null) {
    const candidate = match[1]?.trim();
    if (candidate && candidate.startsWith('{')) {
      return candidate;
    }
  }

  const start = trimmed.indexOf('{');
  if (start < 0) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
    } else if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return trimmed.slice(start, i + 1).trim();
      }
    }
  }

  const lastBrace = trimmed.lastIndexOf('}');
  if (lastBrace > start) {
    return trimmed.slice(start, lastBrace + 1).trim();
  }
  return null;
}

function parseLooseJson(jsonText: string): unknown {
  try {
    return JSON.parse(jsonText);
  } catch {
    const noTrailing = jsonText.replace(/,\s*([}\]])/gu, '$1');
    return JSON.parse(noTrailing);
  }
}

function readStringField(obj: Record<string, unknown>, keys: readonly string[]): string {
  for (const k of keys) {
    const val = obj[k];
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
  }
  return '';
}

function readNumberField(obj: Record<string, unknown>, keys: readonly string[], fallback: number): number {
  for (const k of keys) {
    const val = obj[k];
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val === 'string' && val.trim()) {
      const cleaned = Number(val.replace(/[^0-9.-]/gu, ''));
      if (Number.isFinite(cleaned)) return cleaned;
    }
  }
  return fallback;
}

/**
 * Validates and normalizes AI Astrogator JSON into a grounded `AiAstrogatorContract`
 * mapped onto the real 18-system Endless Sky star map.
 */
export function parseAiAstrogatorContract(
  rawText: string,
  currentSystemId = 'sol',
):
  | { readonly ok: true; readonly contract: AiAstrogatorContract }
  | { readonly ok: false; readonly error: string } {
  const jsonText = extractJsonObjectFromText(rawText);
  if (!jsonText) {
    return {
      ok: false,
      error: 'Could not find a structured JSON mission contract in the AI response. Please retry.',
    };
  }

  let parsed: unknown;
  try {
    parsed = parseLooseJson(jsonText);
  } catch {
    return {
      ok: false,
      error: 'The AI Astrogator response contained malformed JSON. Please retry.',
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'Unexpected Astrogator payload: expected a JSON object.',
    };
  }

  const obj = parsed as Record<string, unknown>;
  const missionTitle = readStringField(obj, ['missionTitle', 'mission_title', 'title']);
  const patron = readStringField(obj, ['patron', 'client', 'issuer']) || 'Spaceport Broker';
  const rawOrigin = readStringField(obj, ['originSystem', 'origin_system', 'origin']);
  const rawDest = readStringField(obj, ['destinationSystem', 'destination_system', 'destination']);
  const narrativeHook = readStringField(obj, ['narrativeHook', 'narrative_hook', 'hook', 'story', 'description']);
  const tradeTip = readStringField(obj, ['tradeTip', 'trade_tip', 'routeTip', 'tradeAdvice']);

  if (!missionTitle) {
    return { ok: false, error: 'AI contract JSON was missing `missionTitle`.' };
  }
  if (!narrativeHook) {
    return { ok: false, error: 'AI contract JSON was missing `narrativeHook`.' };
  }

  const originSys =
    resolveStarSystemByNameOrId(rawOrigin) ??
    getStarSystem(currentSystemId) ??
    STAR_SYSTEMS[0]!;

  let destSys = resolveStarSystemByNameOrId(rawDest);
  if (!destSys || destSys.id === originSys.id) {
    const fallbackDestId = originSys.links[0] ?? 'sirius';
    destSys = getStarSystem(fallbackDestId) ?? STAR_SYSTEMS.find((s) => s.id !== originSys.id)!;
  }

  const path = findHyperspacePath(originSys.id, destSys.id);
  const hops = path ? Math.max(1, path.length - 1) : 1;

  const cargoTons = Math.max(0, Math.min(200, Math.round(readNumberField(obj, ['cargoTons', 'cargo_tons', 'cargo'], 8))));
  const rewardCredits = Math.max(
    5_000,
    Math.min(500_000, Math.round(readNumberField(obj, ['rewardCredits', 'reward_credits', 'reward'], 25_000))),
  );

  return {
    ok: true,
    contract: {
      missionTitle,
      patron,
      originSystem: originSys.name,
      originSystemId: originSys.id,
      destinationSystem: destSys.name,
      destinationSystemId: destSys.id,
      cargoTons,
      rewardCredits,
      narrativeHook,
      tradeTip:
        tradeTip ||
        `Check regional spreads between ${originSys.name} and ${destSys.name} before departing to fill remaining cargo tons.`,
      hops,
    },
  };
}

export function buildAstrogatorMessages(options: {
  readonly prompt: string;
  readonly state: PilotProfileState;
}): readonly NimiLocalAppTextMessage[] {
  const { state } = options;
  const sys = getStarSystem(state.currentSystemId) ?? STAR_SYSTEMS[0]!;
  const ship = getActiveShip(state);
  const usedCargo = getUsedCargoTons(state);
  const stats = computeShipStats(ship, usedCargo);
  const freeCargo = getFreeCargoTons(state);
  const localPrices = getSystemMarketPrices(sys.id, state.day);
  const topRoutes = findTopTradeRoutesFrom(sys.id, state.day, 4);
  const activeMissionCount = getActiveMissions(state).length;

  const systemList = STAR_SYSTEMS.map(
    (s) => `${s.name} (${REGION_META[s.region].name}, planet: ${s.planetName})`,
  ).join('; ');

  const routeSummary =
    topRoutes.length > 0
      ? topRoutes
          .map(
            (r) =>
              `${r.commodity}: buy ${r.fromSystemName} @ ${r.buyPrice} cr/t -> sell ${r.toSystemName} @ ${r.sellPrice} cr/t (+${r.profitPerTon} cr/t over ${r.hops} ${r.hops === 1 ? 'jump' : 'jumps'})`,
          )
          .join('\n')
      : 'No immediate arbitrage spreads over 45 cr/t.';

  const schemaExample = {
    missionTitle: 'Cryo-Serum Express to Vega Prime',
    patron: 'Dr. Helena Cho · Sol Bio-Logistics',
    originSystem: sys.name,
    destinationSystem: 'Vega',
    cargoTons: Math.min(10, Math.max(4, freeCargo || 6)),
    rewardCredits: 32500,
    narrativeHook:
      'A syndicate quarantine on the southern lanes delayed Vega Prime medical freighters; deliver six pressurized canisters before Day 4.',
    tradeTip:
      'Fill remaining hold space with Medical supplies in Sirius or Sol and return via Rutilicus carrying low-cost Food.',
  };

  return [
    {
      role: 'system',
      text: [
        'You are the Endless Sky AI Astrogator & Spaceport Bar Mission Narrator.',
        'Generate one grounded Spaceport Story Mission Contract + Profitable Trade Route Brief tailored to the captain live telemetry.',
        `Valid star systems in this galaxy: ${systemList}`,
        'Rules:',
        `- originSystem MUST be "${sys.name}".`,
        `- destinationSystem MUST be one of the valid star systems above and DIFFERENT from "${sys.name}".`,
        `- cargoTons MUST fit within the captain free cargo space (${freeCargo}t) or be 0 for courier/escort missions.`,
        '- rewardCredits should be realistic (12000 to 120000 cr depending on jump distance and cargo).',
        '- tradeTip must reference concrete commodities (Food, Medical, Electronics, Heavy Metals, Luxury Goods, Industrial) and real star systems from the live spreads.',
        '- Output ONLY a single fenced ```json code block matching this exact schema:',
        JSON.stringify(schemaExample),
      ].join('\n'),
    },
    {
      role: 'user',
      text: [
        `Pilot: ${state.pilotName} | Day ${state.day} | Credits: ${state.credits.toLocaleString()} cr`,
        `Current System: ${sys.name} (${sys.planetName}, ${REGION_META[sys.region].name})`,
        `Flagship: ${ship.name} (${stats.hullSpec.name}) | Fuel: ${ship.fuel}/${stats.fuelCapacity} (${stats.jumpFuelCost}/jump) | Free Cargo: ${freeCargo}/${stats.cargoSpace}t | Active Missions: ${activeMissionCount}`,
        `Local Market Prices (cr/t): ${Object.entries(localPrices)
          .map(([k, v]) => `${k}=${v}`)
          .join(', ')}`,
        `Top Live Arbitrage Routes from ${sys.name}:\n${routeSummary}`,
        '',
        `Captain Request:\n${options.prompt.trim()}`,
      ].join('\n'),
    },
  ];
}

export async function generateAstrogatorContract(options: {
  readonly prompt: string;
  readonly state: PilotProfileState;
  readonly signal?: AbortSignal;
  readonly onDelta?: (delta: string, accumulated: string) => void;
  readonly requireRuntimeFn?: RequireRuntimeFn;
}): Promise<AstrogatorOutcome> {
  const requireFn = options.requireRuntimeFn ?? requireNimiRuntime;
  const runtime = await requireFn({
    feature: 'AI Astrogator',
    slotId: SHIP_NAVIGATOR_SLOT_ID,
    ...(options.signal ? { signal: options.signal } : {}),
  });

  if (isNimiConnectionRequiredResult(runtime) || !runtime.ok) {
    return { status: 'connection-required', blocked: runtime };
  }

  const { scope } = runtime;
  if (scope.signal.aborted || options.signal?.aborted) {
    return { status: 'cancelled', partialText: '' };
  }

  let cancelled = false;
  let cancelStreamFn: (() => Promise<void>) | null = null;
  const triggerCancel = () => {
    if (cancelled) return;
    cancelled = true;
    void cancelStreamFn?.().catch(() => undefined);
  };

  const unregister = registerActiveNimiOperation(triggerCancel);
  options.signal?.addEventListener('abort', triggerCancel, { once: true });
  scope.signal.addEventListener('abort', triggerCancel, { once: true });

  let accumulated = '';
  try {
    const turnInput: NimiLocalAppTextTurnInput = {
      selection: { slotId: SHIP_NAVIGATOR_SLOT_ID },
      messages: [
        ...buildAstrogatorMessages({
          prompt: options.prompt,
          state: options.state,
        }),
      ],
      maxTokens: SHIP_NAVIGATOR_MAX_TOKENS,
      temperature: 0.4,
    };

    const stream = await scope.client.ai.text.streamTurn(turnInput);
    cancelStreamFn = () => stream.cancel();

    if (cancelled || scope.signal.aborted || options.signal?.aborted) {
      await stream.cancel().catch(() => undefined);
      return { status: 'cancelled', partialText: accumulated };
    }

    for await (const event of stream as AsyncIterable<NimiLocalAppTextTurnEvent>) {
      if (cancelled || scope.signal.aborted || options.signal?.aborted) {
        await stream.cancel().catch(() => undefined);
        return { status: 'cancelled', partialText: accumulated };
      }

      if (event.type === 'delta' && event.text) {
        accumulated += event.text;
        options.onDelta?.(event.text, accumulated);
      } else if (event.type === 'failed') {
        const hint = event.actionHint ? ` (${event.actionHint})` : '';
        return {
          status: 'failed',
          message: `${event.reasonCode || 'AI Astrogator turn failed'}${hint}`,
          partialText: accumulated,
        };
      } else if (event.type === 'completed') {
        break;
      }
    }

    if (cancelled) {
      return { status: 'cancelled', partialText: accumulated };
    }

    const parsed = parseAiAstrogatorContract(accumulated, options.state.currentSystemId);
    if (!parsed.ok) {
      return {
        status: 'failed',
        message: parsed.error,
        partialText: accumulated,
      };
    }

    return {
      status: 'completed',
      contract: parsed.contract,
      rawText: accumulated,
    };
  } catch (error) {
    if (cancelled || scope.signal.aborted || options.signal?.aborted) {
      return { status: 'cancelled', partialText: accumulated };
    }
    return {
      status: 'failed',
      message: error instanceof Error ? error.message : String(error),
      partialText: accumulated,
    };
  } finally {
    unregister();
    options.signal?.removeEventListener('abort', triggerCancel);
    scope.signal.removeEventListener('abort', triggerCancel);
  }
}
