import {
  getNimiShell,
  requireNimiRuntime,
  waitForNimiShell,
  type NimiAppScope,
  type NimiRequireRuntimeResult,
  type NimiShellElement,
} from '@nimiplatform/app-shell';
import type {
  NimiAppIntegrationProvider,
  NimiIntegrationProviderOperation,
} from '@nimiplatform/sdk/app';
import {
  computeShipStats,
  getActiveMissions,
  getActiveShip,
  getStarSystem,
  getUsedCargoTons,
  REGION_META,
  type PilotProfileState,
} from '@/core/galaxy';
import { loadPilotProfile } from '@/core/storage';

export const ENDLESS_SKY_INTEGRATION_ID = 'io.github.nimiplatform.endless_sky.pilot.v1';
export const ENDLESS_SKY_INTEGRATION_DISPLAY_NAME = 'Endless Sky · Pilot Telemetry';
export const PILOT_GET_STATUS_OP = 'pilot.get_status';
export const PILOT_LIST_MISSIONS_OP = 'pilot.list_missions';

export interface PilotStatusOutput {
  readonly pilotName: string;
  readonly day: number;
  readonly credits: number;
  readonly lifetimeTradeProfit: number;
  readonly currentSystemId: string;
  readonly currentSystemName: string;
  readonly planetName: string;
  readonly region: string;
  readonly docked: boolean;
  readonly flagship: {
    readonly uid: string;
    readonly name: string;
    readonly hullClass: string;
    readonly fuel: number;
    readonly fuelCapacity: number;
    readonly cargoUsed: number;
    readonly cargoCapacity: number;
    readonly shields: number;
    readonly hull: number;
    readonly outfitCount: number;
  };
  readonly fleetSize: number;
  readonly activeMissionCount: number;
  readonly completedMissionCount: number;
  readonly reputation: Readonly<Record<string, number>>;
}

export interface PilotListMissionsInput {
  readonly status?: 'active' | 'completed' | 'all';
  readonly limit?: number;
}

export interface PilotListMissionsOutput {
  readonly totalMissions: number;
  readonly activeCount: number;
  readonly completedCount: number;
  readonly returnedCount: number;
  readonly missions: readonly {
    readonly id: string;
    readonly title: string;
    readonly kind: string;
    readonly patron: string;
    readonly originSystem: string;
    readonly destinationSystem: string;
    readonly cargoTons: number;
    readonly passengers: number;
    readonly rewardCredits: number;
    readonly status: 'active' | 'completed';
    readonly source: 'job-board' | 'ai-astrogator';
    readonly acceptedDay: number;
  }[];
}

const PILOT_GET_STATUS_INPUT_SCHEMA = JSON.stringify({
  type: 'object',
  additionalProperties: false,
  properties: {},
});

const PILOT_GET_STATUS_OUTPUT_SCHEMA = JSON.stringify({
  type: 'object',
  additionalProperties: false,
  properties: {
    pilotName: { type: 'string' },
    day: { type: 'integer' },
    credits: { type: 'integer' },
    lifetimeTradeProfit: { type: 'integer' },
    currentSystemId: { type: 'string' },
    currentSystemName: { type: 'string' },
    planetName: { type: 'string' },
    region: { type: 'string' },
    docked: { type: 'boolean' },
    flagship: {
      type: 'object',
      properties: {
        uid: { type: 'string' },
        name: { type: 'string' },
        hullClass: { type: 'string' },
        fuel: { type: 'integer' },
        fuelCapacity: { type: 'integer' },
        cargoUsed: { type: 'integer' },
        cargoCapacity: { type: 'integer' },
        shields: { type: 'integer' },
        hull: { type: 'integer' },
        outfitCount: { type: 'integer' },
      },
      required: [
        'uid',
        'name',
        'hullClass',
        'fuel',
        'fuelCapacity',
        'cargoUsed',
        'cargoCapacity',
        'shields',
        'hull',
        'outfitCount',
      ],
    },
    fleetSize: { type: 'integer' },
    activeMissionCount: { type: 'integer' },
    completedMissionCount: { type: 'integer' },
    reputation: { type: 'object' },
  },
  required: [
    'pilotName',
    'day',
    'credits',
    'lifetimeTradeProfit',
    'currentSystemId',
    'currentSystemName',
    'planetName',
    'region',
    'docked',
    'flagship',
    'fleetSize',
    'activeMissionCount',
    'completedMissionCount',
    'reputation',
  ],
});

const PILOT_LIST_MISSIONS_INPUT_SCHEMA = JSON.stringify({
  type: 'object',
  additionalProperties: false,
  properties: {
    status: { type: 'string', enum: ['active', 'completed', 'all'] },
    limit: { type: 'integer', minimum: 1, maximum: 100 },
  },
});

const PILOT_LIST_MISSIONS_OUTPUT_SCHEMA = JSON.stringify({
  type: 'object',
  additionalProperties: false,
  properties: {
    totalMissions: { type: 'integer' },
    activeCount: { type: 'integer' },
    completedCount: { type: 'integer' },
    returnedCount: { type: 'integer' },
    missions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          kind: { type: 'string' },
          patron: { type: 'string' },
          originSystem: { type: 'string' },
          destinationSystem: { type: 'string' },
          cargoTons: { type: 'integer' },
          passengers: { type: 'integer' },
          rewardCredits: { type: 'integer' },
          status: { type: 'string' },
          source: { type: 'string' },
          acceptedDay: { type: 'integer' },
        },
        required: [
          'id',
          'title',
          'kind',
          'patron',
          'originSystem',
          'destinationSystem',
          'cargoTons',
          'passengers',
          'rewardCredits',
          'status',
          'source',
          'acceptedDay',
        ],
      },
    },
  },
  required: ['totalMissions', 'activeCount', 'completedCount', 'returnedCount', 'missions'],
});

export const ENDLESS_SKY_INTEGRATION_OPERATIONS: readonly NimiIntegrationProviderOperation[] =
  Object.freeze([
    {
      name: PILOT_GET_STATUS_OP,
      displayName: 'Get Endless Sky pilot status',
      description:
        'Return current star system, credits, flagship fuel and cargo capacity, fleet count, and faction reputation.',
      inputSchemaJson: PILOT_GET_STATUS_INPUT_SCHEMA,
      outputSchemaJson: PILOT_GET_STATUS_OUTPUT_SCHEMA,
      effect: 'read',
      supportsCancel: false,
      retryPolicy: 'none',
    },
    {
      name: PILOT_LIST_MISSIONS_OP,
      displayName: 'List Endless Sky pilot missions',
      description:
        'Return active and completed spaceport contracts in the Endless Sky pilot mission log.',
      inputSchemaJson: PILOT_LIST_MISSIONS_INPUT_SCHEMA,
      outputSchemaJson: PILOT_LIST_MISSIONS_OUTPUT_SCHEMA,
      effect: 'read',
      supportsCancel: false,
      retryPolicy: 'none',
    },
  ]);

export interface PilotStoreAdapter {
  readonly readState: () => PilotProfileState;
}

export function selectPilotStatusSnapshot(state: PilotProfileState): PilotStatusOutput {
  const sys = getStarSystem(state.currentSystemId);
  const flagship = getActiveShip(state);
  const cargoUsed = getUsedCargoTons(state);
  const stats = computeShipStats(flagship, cargoUsed);
  const activeCount = getActiveMissions(state).length;
  const completedCount = state.missions.filter((m) => m.status === 'completed').length;

  return {
    pilotName: state.pilotName,
    day: state.day,
    credits: state.credits,
    lifetimeTradeProfit: state.lifetimeTradeProfit,
    currentSystemId: state.currentSystemId,
    currentSystemName: sys?.name ?? state.currentSystemId,
    planetName: sys?.planetName ?? 'Unknown',
    region: sys ? REGION_META[sys.region].name : 'Unknown',
    docked: state.docked,
    flagship: {
      uid: flagship.uid,
      name: flagship.name,
      hullClass: stats.hullSpec.name,
      fuel: flagship.fuel,
      fuelCapacity: stats.fuelCapacity,
      cargoUsed,
      cargoCapacity: stats.cargoSpace,
      shields: stats.shields,
      hull: stats.hull,
      outfitCount: flagship.outfits.length,
    },
    fleetSize: state.fleet.length,
    activeMissionCount: activeCount,
    completedMissionCount: completedCount,
    reputation: {
      republic: state.reputation['republic-core'],
      freeWorlds: state.reputation['free-worlds'],
      syndicate: state.reputation['syndicate-frontier'],
    },
  };
}

export function selectPilotMissionsSnapshot(
  state: PilotProfileState,
  input: PilotListMissionsInput = {},
): PilotListMissionsOutput {
  const statusFilter =
    input.status === 'active' || input.status === 'completed' || input.status === 'all'
      ? input.status
      : 'all';
  const limit =
    typeof input.limit === 'number' && Number.isFinite(input.limit) && input.limit > 0
      ? Math.min(100, Math.floor(input.limit))
      : 50;

  const activeCount = state.missions.filter((m) => m.status === 'active').length;
  const completedCount = state.missions.filter((m) => m.status === 'completed').length;

  const filtered = state.missions.filter((m) =>
    statusFilter === 'all' ? true : m.status === statusFilter,
  );
  const sliced = filtered.slice(0, limit).map((m) => ({
    id: m.id,
    title: m.title,
    kind: m.kind,
    patron: m.patron,
    originSystem: getStarSystem(m.originSystemId)?.name ?? m.originSystemId,
    destinationSystem: getStarSystem(m.destinationSystemId)?.name ?? m.destinationSystemId,
    cargoTons: m.cargoTons,
    passengers: m.passengers,
    rewardCredits: m.rewardCredits,
    status: m.status,
    source: m.source,
    acceptedDay: m.acceptedDay,
  }));

  return {
    totalMissions: state.missions.length,
    activeCount,
    completedCount,
    returnedCount: sliced.length,
    missions: sliced,
  };
}

export function dispatchPilotIntegrationOperation(
  store: PilotStoreAdapter,
  operation: string,
  inputJson: string,
): unknown {
  let parsed: unknown = {};
  if (inputJson && inputJson.trim()) {
    try {
      parsed = JSON.parse(inputJson);
    } catch {
      throw new Error('ENDLESS_SKY_INVALID_INPUT');
    }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('ENDLESS_SKY_INVALID_INPUT');
  }
  const obj = parsed as Record<string, unknown>;

  if (operation === PILOT_GET_STATUS_OP) {
    return selectPilotStatusSnapshot(store.readState());
  }

  if (operation === PILOT_LIST_MISSIONS_OP) {
    const status =
      obj.status === 'active' || obj.status === 'completed' || obj.status === 'all'
        ? obj.status
        : undefined;
    return selectPilotMissionsSnapshot(store.readState(), {
      status,
      limit: typeof obj.limit === 'number' ? obj.limit : undefined,
    });
  }

  throw new Error('ENDLESS_SKY_UNSUPPORTED_OPERATION');
}

/**
 * Resolves the integration provider directly from `scope.client.integration`
 * without importing runtime code from `@nimiplatform/sdk`.
 */
export function resolvePilotIntegrationProvider(
  scope: NimiAppScope,
): NimiAppIntegrationProvider | null {
  const candidate = (
    scope.client as { integration?: Partial<NimiAppIntegrationProvider> }
  ).integration;
  if (
    candidate &&
    typeof candidate.registerProvider === 'function' &&
    typeof candidate.unregisterProvider === 'function' &&
    typeof candidate.pollProvider === 'function' &&
    typeof candidate.completeProvider === 'function'
  ) {
    return candidate as NimiAppIntegrationProvider;
  }
  return null;
}

/**
 * On-demand runtime check helper for integration setup, intentionally omitting `action`
 * because `NimiRequireRuntimeAction` does not declare an integration action.
 */
export async function requirePilotIntegrationRuntime(options: {
  readonly silent?: boolean;
  readonly signal?: AbortSignal;
} = {}): Promise<NimiRequireRuntimeResult> {
  return requireNimiRuntime({
    feature: 'Endless Sky Pilot Integration',
    ...(options.silent !== undefined ? { silent: options.silent } : {}),
    ...(options.signal ? { signal: options.signal } : {}),
  });
}

export async function servePilotIntegrationScope(
  provider: NimiAppIntegrationProvider,
  store: PilotStoreAdapter,
  signal: AbortSignal,
): Promise<void> {
  const target = await provider.registerProvider({
    integrationId: ENDLESS_SKY_INTEGRATION_ID,
    displayName: ENDLESS_SKY_INTEGRATION_DISPLAY_NAME,
    skill:
      'Inspect live Endless Sky pilot status (system, credits, flagship fuel/cargo, reputation) and list active or completed spaceport missions.',
    operations: [...ENDLESS_SKY_INTEGRATION_OPERATIONS],
  });

  try {
    while (!signal.aborted) {
      let batch;
      try {
        batch = await provider.pollProvider({ waitMs: 25_000 });
      } catch {
        if (signal.aborted) break;
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }

      for (const call of batch.calls) {
        if (signal.aborted) return;
        let resultJson = '';
        let errorCode = '';
        try {
          if (call.targetRef !== target.targetRef) {
            throw new Error('ENDLESS_SKY_TARGET_MISMATCH');
          }
          const payload = dispatchPilotIntegrationOperation(
            store,
            call.operation,
            call.inputJson,
          );
          resultJson = JSON.stringify(payload);
        } catch (cause) {
          resultJson = '';
          errorCode =
            cause instanceof Error && /^ENDLESS_SKY_[A-Z_]+$/u.test(cause.message)
              ? cause.message
              : 'ENDLESS_SKY_OPERATION_FAILED';
        }

        if (!signal.aborted) {
          await provider
            .completeProvider({
              callId: call.callId,
              resultJson,
              errorCode,
            })
            .catch(() => undefined);
        }
      }
    }
  } finally {
    await provider
      .unregisterProvider({ targetRef: target.targetRef })
      .catch(() => undefined);
  }
}

/**
 * Passively attaches to `<nimi-shell>` and registers `io.github.nimiplatform.endless_sky.pilot.v1`
 * whenever a connected Runtime scope provides `scope.client.integration`.
 */
export function attachPilotIntegrationProvider(
  options: {
    readonly shell?: NimiShellElement | null;
    readonly store?: PilotStoreAdapter;
  } = {},
): () => void {
  const store: PilotStoreAdapter = options.store ?? {
    readState: () => loadPilotProfile(),
  };

  let disposed = false;
  let activeController: AbortController | null = null;
  let activeScopeRef: NimiAppScope | null = null;
  let boundShell: NimiShellElement | null = null;

  const stopCurrent = (): void => {
    activeController?.abort();
    activeController = null;
    activeScopeRef = null;
  };

  const startForScope = (scope: NimiAppScope | null | undefined): void => {
    if (disposed) return;
    if (!scope || scope.signal.aborted) {
      stopCurrent();
      return;
    }
    if (activeScopeRef === scope) return;
    stopCurrent();

    const provider = resolvePilotIntegrationProvider(scope);
    if (!provider) return;

    const controller = new AbortController();
    activeController = controller;
    activeScopeRef = scope;

    const onScopeAbort = () => controller.abort();
    scope.signal.addEventListener('abort', onScopeAbort, { once: true });

    void servePilotIntegrationScope(provider, store, controller.signal)
      .catch(() => {
        // Provider unavailable or integration.provide not active on this session.
      })
      .finally(() => {
        scope.signal.removeEventListener('abort', onScopeAbort);
        if (activeController === controller) {
          activeController = null;
          activeScopeRef = null;
        }
      });
  };

  const onScopeChange = (event: Event): void => {
    const detail = (event as CustomEvent<{ scope?: NimiAppScope | null }>).detail;
    startForScope(detail?.scope ?? null);
  };

  const onDisconnected = (): void => {
    stopCurrent();
  };

  const onRevoked = (): void => {
    stopCurrent();
  };

  const bind = (shell: NimiShellElement): void => {
    if (disposed || boundShell === shell) return;
    boundShell = shell;
    shell.addEventListener('nimi:scope-change', onScopeChange);
    shell.addEventListener('nimi:disconnected', onDisconnected);
    shell.addEventListener('nimi:revoked', onRevoked);
    startForScope(shell.scope);
  };

  const immediate = options.shell ?? getNimiShell();
  if (immediate) {
    bind(immediate);
  } else if (typeof document !== 'undefined') {
    void waitForNimiShell({ timeoutMs: 15_000 })
      .then((shell) => bind(shell))
      .catch(() => undefined);
  }

  return () => {
    disposed = true;
    stopCurrent();
    if (boundShell) {
      boundShell.removeEventListener('nimi:scope-change', onScopeChange);
      boundShell.removeEventListener('nimi:disconnected', onDisconnected);
      boundShell.removeEventListener('nimi:revoked', onRevoked);
      boundShell = null;
    }
  };
}
