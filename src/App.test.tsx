import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { createInitialPilotState } from './core/galaxy';

describe('Endless Sky App UI & Nimi v2 non-intrusive contract', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders clean local-first star map without permanent Nimi chrome and executes AI accept-mission flow', async () => {
    const user = userEvent.setup();
    const controller = new AbortController();

    const requireRuntimeFn = vi.fn(async () => ({
      ok: true as const,
      scope: {
        signal: controller.signal,
        client: {
          ai: {
            text: {
              streamTurn: async () => ({
                cancel: async () => undefined,
                async *[Symbol.asyncIterator]() {
                  yield {
                    type: 'delta',
                    text: JSON.stringify({
                      missionTitle: 'Free Worlds Medical Relief',
                      patron: 'Councilor Mara',
                      originSystem: 'Sol',
                      destinationSystem: 'Rutilicus',
                      cargoTons: 8,
                      rewardCredits: 36000,
                      narrativeHook: 'Deliver emergency vaccines past customs checkpoints to New Boston.',
                      tradeTip: 'Load cheap Food in Rutilicus to sell back in Sol for huge margins.',
                    }),
                  };
                  yield { type: 'completed' };
                },
              }),
            },
          },
        },
      },
    }));

    const { container } = render(
      <App initialState={createInitialPilotState()} requireRuntimeFn={requireRuntimeFn as never} />,
    );

    // Core stable hooks visible immediately; AI drawer & model pill hidden until requested
    expect(screen.getByTestId('es-starmap-svg')).toBeInTheDocument();
    expect(screen.getByTestId('es-credits-readout')).toHaveTextContent('250,000 cr');
    expect(screen.getByTestId('es-mission-count')).toHaveTextContent('1');
    expect(screen.queryByTestId('es-ai-drawer')).not.toBeInTheDocument();
    expect(container.querySelector('nimi-model-pill')).toBeNull();

    // Open on-demand AI Astrogator drawer
    await user.click(screen.getByTestId('es-open-ai-btn'));
    expect(screen.getByTestId('es-ai-drawer')).toBeInTheDocument();

    const pill = container.querySelector('nimi-model-pill');
    expect(pill).not.toBeNull();
    expect(pill?.getAttribute('slot-id')).toBe('ship_navigator');

    // Fill sample brief, generate contract, and 1-click accept into Mission Log
    await user.click(screen.getByTestId('es-ai-sample-btn'));
    expect((screen.getByTestId('es-ai-input') as HTMLTextAreaElement).value.length).toBeGreaterThan(20);

    await user.click(screen.getByTestId('es-ai-generate-btn'));
    const acceptBtn = await screen.findByTestId('es-ai-accept-btn');
    await user.click(acceptBtn);

    expect(screen.getByTestId('es-mission-count')).toHaveTextContent('2');
  });

  it('displays es-ai-error when AI response cannot be parsed into a contract', async () => {
    const user = userEvent.setup();
    const controller = new AbortController();

    const requireRuntimeFn = vi.fn(async () => ({
      ok: true as const,
      scope: {
        signal: controller.signal,
        client: {
          ai: {
            text: {
              streamTurn: async () => ({
                cancel: async () => undefined,
                async *[Symbol.asyncIterator]() {
                  yield { type: 'delta', text: 'I cannot generate JSON right now.' };
                  yield { type: 'completed' };
                },
              }),
            },
          },
        },
      },
    }));

    render(
      <App initialState={createInitialPilotState()} requireRuntimeFn={requireRuntimeFn as never} />,
    );

    await user.click(screen.getByTestId('es-open-ai-btn'));
    await user.click(screen.getByTestId('es-ai-sample-btn'));
    await user.click(screen.getByTestId('es-ai-generate-btn'));

    const err = await screen.findByTestId('es-ai-error');
    expect(err).toHaveTextContent(/structured JSON/i);
  });

  it('retains all local pilot credits, cargo, ships, and missions on transient disconnect', async () => {
    const user = userEvent.setup();
    const mockShell = document.createElement('div');

    render(
      <App initialState={createInitialPilotState()} shell={mockShell as never} />,
    );

    // Jump from Sol -> Sirius and complete the starter mission (+18,500 cr -> 268,500 cr)
    await user.click(screen.getByTestId('es-jump-btn'));
    const deliverBtn = await screen.findByTestId('es-complete-mission-mission-starter-sirius');
    await user.click(deliverBtn);

    expect(screen.getByTestId('es-credits-readout')).toHaveTextContent('268,500 cr');
    expect(screen.getByTestId('es-mission-count')).toHaveTextContent('0');

    // Dispatch transient disconnect event from `<nimi-shell>`
    mockShell.dispatchEvent(
      new CustomEvent('nimi:scope-change', {
        detail: {
          scope: null,
          retained: true,
          reason: 'transient-disconnect',
        },
      }),
    );

    // All local pilot progress MUST remain intact
    await waitFor(() => {
      expect(screen.getByTestId('es-credits-readout')).toHaveTextContent('268,500 cr');
      expect(screen.getByTestId('es-mission-count')).toHaveTextContent('0');
      expect(screen.getByTestId('es-starmap-svg')).toBeInTheDocument();
    });
  });
});
