import { describe, expect, it, vi } from 'vitest';
import type { NimiAppIntegrationProvider } from '@nimiplatform/sdk/app';
import { completeMission, createInitialPilotState, executeHyperspaceJump } from '@/core/galaxy';
import {
  attachPilotIntegrationProvider,
  dispatchPilotIntegrationOperation,
  ENDLESS_SKY_INTEGRATION_ID,
  ENDLESS_SKY_INTEGRATION_OPERATIONS,
  PILOT_GET_STATUS_OP,
  PILOT_LIST_MISSIONS_OP,
  servePilotIntegrationScope,
} from './pilot-provider';

describe('Endless Sky integration provider (io.github.nimiplatform.endless_sky.pilot.v1)', () => {
  it('declares strict v1 provider metadata with retryPolicy none and supportsCancel false', () => {
    expect(ENDLESS_SKY_INTEGRATION_ID).toBe('io.github.nimiplatform.endless_sky.pilot.v1');
    expect(ENDLESS_SKY_INTEGRATION_OPERATIONS.map((o) => o.name)).toEqual([
      PILOT_GET_STATUS_OP,
      PILOT_LIST_MISSIONS_OP,
    ]);
    for (const op of ENDLESS_SKY_INTEGRATION_OPERATIONS) {
      expect(op.retryPolicy).toBe('none');
      expect(op.supportsCancel).toBe(false);
      expect(op.effect).toBe('read');
    }
  });

  it('dispatches pilot.get_status and pilot.list_missions accurately', () => {
    const start = createInitialPilotState('Capt. Reyna');
    const arrived = executeHyperspaceJump(start, 'sirius').state;
    const completed = completeMission(arrived, 'mission-starter-sirius').state;
    const store = { readState: () => completed };

    const status = dispatchPilotIntegrationOperation(store, PILOT_GET_STATUS_OP, '{}') as {
      pilotName: string;
      currentSystemId: string;
      credits: number;
      completedMissionCount: number;
      flagship: { hullClass: string };
    };
    expect(status.pilotName).toBe('Capt. Reyna');
    expect(status.currentSystemId).toBe('sirius');
    expect(status.completedMissionCount).toBe(1);
    expect(status.flagship.hullClass).toBe('Shuttle');

    const completedList = dispatchPilotIntegrationOperation(
      store,
      PILOT_LIST_MISSIONS_OP,
      JSON.stringify({ status: 'completed', limit: 10 }),
    ) as { completedCount: number; returnedCount: number; missions: { id: string }[] };
    expect(completedList.completedCount).toBe(1);
    expect(completedList.returnedCount).toBe(1);
    expect(completedList.missions[0]?.id).toBe('mission-starter-sirius');

    const activeList = dispatchPilotIntegrationOperation(
      store,
      PILOT_LIST_MISSIONS_OP,
      JSON.stringify({ status: 'active' }),
    ) as { activeCount: number; returnedCount: number };
    expect(activeList.activeCount).toBe(0);
    expect(activeList.returnedCount).toBe(0);

    expect(() =>
      dispatchPilotIntegrationOperation(store, 'pilot.unknown', '{}'),
    ).toThrow('ENDLESS_SKY_UNSUPPORTED_OPERATION');
  });

  it('registers, serves polled calls, completes responses, and unregisters on abort', async () => {
    const controller = new AbortController();
    const state = createInitialPilotState();
    let pollCount = 0;

    const completeProvider = vi.fn(async () => undefined);
    const unregisterProvider = vi.fn(async () => undefined);
    const registerProvider = vi.fn(async () => ({ targetRef: 'target-es-1' }));
    const pollProvider = vi.fn(async () => {
      pollCount += 1;
      if (pollCount === 1) {
        return {
          calls: [
            {
              callId: 'call-1',
              targetRef: 'target-es-1',
              operation: PILOT_GET_STATUS_OP,
              inputJson: '{}',
            },
          ],
        };
      }
      controller.abort();
      return { calls: [] };
    });

    const provider = {
      registerProvider,
      pollProvider,
      completeProvider,
      unregisterProvider,
    } as unknown as NimiAppIntegrationProvider;

    await servePilotIntegrationScope(provider, { readState: () => state }, controller.signal);

    expect(registerProvider).toHaveBeenCalledWith(
      expect.objectContaining({
        integrationId: ENDLESS_SKY_INTEGRATION_ID,
      }),
    );
    expect(completeProvider).toHaveBeenCalledWith(
      expect.objectContaining({
        callId: 'call-1',
        errorCode: '',
      }),
    );
    expect(unregisterProvider).toHaveBeenCalledWith({ targetRef: 'target-es-1' });
  });

  it('passively binds to shell scope-change events and unregisters cleanly on disconnect', async () => {
    const shellEl = document.createElement('div');
    const registerProvider = vi.fn(async () => ({ targetRef: 'target-live-1' }));
    const unregisterProvider = vi.fn(async () => undefined);
    const pollProvider = vi.fn(
      () => new Promise<{ calls: [] }>((resolve) => setTimeout(() => resolve({ calls: [] }), 50)),
    );
    const completeProvider = vi.fn(async () => undefined);

    const detach = attachPilotIntegrationProvider({
      shell: shellEl as never,
      store: { readState: () => createInitialPilotState() },
    });

    const scopeController = new AbortController();
    shellEl.dispatchEvent(
      new CustomEvent('nimi:scope-change', {
        detail: {
          scope: {
            signal: scopeController.signal,
            client: {
              integration: {
                registerProvider,
                unregisterProvider,
                pollProvider,
                completeProvider,
              },
            },
          },
        },
      }),
    );

    await vi.waitFor(() => {
      expect(registerProvider).toHaveBeenCalledTimes(1);
    });

    shellEl.dispatchEvent(
      new CustomEvent('nimi:scope-change', {
        detail: { scope: null, retained: true, reason: 'transient-disconnect' },
      }),
    );

    await vi.waitFor(() => {
      expect(unregisterProvider).toHaveBeenCalledWith({ targetRef: 'target-live-1' });
    });

    detach();
  });
});
