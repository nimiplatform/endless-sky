import {
  createInitialPilotState,
  validateAndHydratePilotState,
  type PilotProfileState,
} from './galaxy';

export const PILOT_STORAGE_KEY = 'nimi.endless-sky.pilot.v1';

export function loadPilotProfile(): PilotProfileState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialPilotState();
  }
  try {
    const raw = window.localStorage.getItem(PILOT_STORAGE_KEY);
    if (!raw) return createInitialPilotState();
    const parsed: unknown = JSON.parse(raw);
    return validateAndHydratePilotState(parsed) ?? createInitialPilotState();
  } catch {
    return createInitialPilotState();
  }
}

export function savePilotProfile(state: PilotProfileState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(PILOT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in restricted sandboxes.
  }
}

export function exportPilotProfileJson(state: PilotProfileState): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedPilotProfileJson(
  jsonText: string,
): { readonly ok: true; readonly state: PilotProfileState } | { readonly ok: false; readonly error: string } {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    const hydrated = validateAndHydratePilotState(parsed);
    if (!hydrated) {
      return {
        ok: false,
        error: 'Invalid Endless Sky pilot profile JSON: missing pilot name, valid star system, or fleet.',
      };
    }
    return { ok: true, state: hydrated };
  } catch {
    return { ok: false, error: 'Malformed JSON file. Please provide a valid .es-pilot.json export.' };
  }
}
