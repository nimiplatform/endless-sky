import { describe, expect, it, vi } from 'vitest';
import { createInitialPilotState } from '@/core/galaxy';
import { NIMI_CONNECTION_REQUIRED_REASON_CODE } from './runtime';
import {
  extractJsonObjectFromText,
  generateAstrogatorContract,
  parseAiAstrogatorContract,
  SHIP_NAVIGATOR_MAX_TOKENS,
  SHIP_NAVIGATOR_SLOT_ID,
} from './navigator';

describe('AI Astrogator JSON extraction & contract parsing', () => {
  it('extracts JSON from fenced markdown blocks and parses all required contract fields', () => {
    const raw = [
      'Here is your spaceport bar briefing, Captain:',
      '```json',
      JSON.stringify({
        missionTitle: 'Syndicate Isotope Express',
        patron: 'Chief Factor Lin',
        originSystem: 'Sol',
        destinationSystem: 'Markab',
        cargoTons: 12,
        rewardCredits: 46500,
        narrativeHook: 'Deliver stabilized sensor cores to Foundry before the shift lockout.',
        tradeTip: 'Return from Markab with low-cost Heavy Metals to sell in Sol.',
      }),
      '```',
    ].join('\n');

    expect(extractJsonObjectFromText(raw)).toContain('Syndicate Isotope Express');
    const parsed = parseAiAstrogatorContract(raw, 'sol');
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.contract.missionTitle).toBe('Syndicate Isotope Express');
      expect(parsed.contract.patron).toBe('Chief Factor Lin');
      expect(parsed.contract.originSystem).toBe('Sol');
      expect(parsed.contract.destinationSystem).toBe('Markab');
      expect(parsed.contract.destinationSystemId).toBe('markab');
      expect(parsed.contract.cargoTons).toBe(12);
      expect(parsed.contract.rewardCredits).toBe(46500);
      expect(parsed.contract.hops).toBe(2);
    }
  });

  it('rejects malformed or missing missionTitle/narrativeHook payloads cleanly', () => {
    expect(parseAiAstrogatorContract('no json here', 'sol').ok).toBe(false);
    expect(parseAiAstrogatorContract('{"missionTitle":"Only Title"}', 'sol').ok).toBe(false);
  });

  it('gates via requireNimiRuntime with ship_navigator slot and streams maxTokens 2048', async () => {
    const state = createInitialPilotState();
    const streamTurn = vi.fn(async () => ({
      cancel: vi.fn(async () => undefined),
      async *[Symbol.asyncIterator]() {
        yield {
          type: 'delta',
          text: JSON.stringify({
            missionTitle: 'Canyon Cryo-Courier',
            patron: 'Dr. Vance',
            originSystem: 'Sol',
            destinationSystem: 'Sirius',
            cargoTons: 6,
            rewardCredits: 24000,
            narrativeHook: 'Rush thermal calibration wafers to Canyon research station.',
            tradeTip: 'Load affordable Medical stock on Sirius for Rutilicus.',
          }),
        };
        yield { type: 'completed' };
      },
    }));

    const controller = new AbortController();
    const requireRuntimeFn = vi.fn(async () => ({
      ok: true as const,
      scope: {
        signal: controller.signal,
        client: {
          ai: {
            text: {
              streamTurn,
            },
          },
        },
      },
    }));

    const outcome = await generateAstrogatorContract({
      prompt: 'Give me a fast profitable run from Sol',
      state,
      requireRuntimeFn: requireRuntimeFn as never,
    });

    expect(requireRuntimeFn).toHaveBeenCalledWith(
      expect.objectContaining({
        feature: 'AI Astrogator',
        slotId: SHIP_NAVIGATOR_SLOT_ID,
      }),
    );
    expect(streamTurn).toHaveBeenCalledWith(
      expect.objectContaining({
        selection: { slotId: SHIP_NAVIGATOR_SLOT_ID },
        maxTokens: SHIP_NAVIGATOR_MAX_TOKENS,
      }),
    );
    expect(outcome.status).toBe('completed');
    if (outcome.status === 'completed') {
      expect(outcome.contract.destinationSystemId).toBe('sirius');
    }
  });

  it('returns connection-required cleanly when runtime is not connected', async () => {
    const state = createInitialPilotState();
    const requireRuntimeFn = vi.fn(async () => ({
      ok: false as const,
      reason: 'disconnected',
      reasonCode: NIMI_CONNECTION_REQUIRED_REASON_CODE,
      prompted: true,
    }));

    const outcome = await generateAstrogatorContract({
      prompt: 'Chart a route',
      state,
      requireRuntimeFn: requireRuntimeFn as never,
    });

    expect(outcome.status).toBe('connection-required');
  });
});
