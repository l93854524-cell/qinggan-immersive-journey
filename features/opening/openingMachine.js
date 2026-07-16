export const SOUND_PREFERENCE_KEY = "qinggan:sound-enabled";

export const initialOpeningState = Object.freeze({
  step: "idle",
  soundEnabled: false,
  originCity: null,
  earthReady: false,
});

export function transitionOpening(state, event) {
  switch (state.step) {
    case "idle":
      return event.type === "START" ? { ...state, step: "sound" } : state;
    case "sound":
      return event.type === "SELECT_SOUND"
        ? { ...state, step: "origin", soundEnabled: event.enabled }
        : state;
    case "origin":
      if (event.type === "SKIP_ORIGIN") return { ...state, step: "earth" };
      if (event.type === "SUBMIT_ORIGIN") {
        return { ...state, step: "earth", originCity: event.city.trim() || null };
      }
      return state;
    case "earth":
      if (event.type === "EARTH_READY") return { ...state, earthReady: true };
      if (event.type === "EARTH_COMPLETE" && state.earthReady) {
        return { ...state, step: "handoff" };
      }
      return state;
    case "handoff":
      return event.type === "HANDOFF_COMPLETE" ? { ...state, step: "day1" } : state;
    default:
      return state;
  }
}
