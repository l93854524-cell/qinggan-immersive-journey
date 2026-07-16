export type OpeningStep = "idle" | "sound" | "origin" | "earth" | "handoff" | "day1";

export interface OpeningState {
  step: OpeningStep;
  soundEnabled: boolean;
  originCity: string | null;
  earthReady: boolean;
}

export type OpeningEvent =
  | { type: "START" }
  | { type: "SELECT_SOUND"; enabled: boolean }
  | { type: "SKIP_ORIGIN" }
  | { type: "SUBMIT_ORIGIN"; city: string }
  | { type: "EARTH_READY" }
  | { type: "EARTH_COMPLETE" }
  | { type: "HANDOFF_COMPLETE" };

export const SOUND_PREFERENCE_KEY: "qinggan:sound-enabled";
export const initialOpeningState: Readonly<OpeningState>;
export function transitionOpening(state: OpeningState, event: OpeningEvent): OpeningState;
