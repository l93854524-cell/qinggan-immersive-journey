/**
 * @typedef {{ speed: number; idleMs: number; interacting: boolean }} RotationState
 * @typedef {{ targetSpeed: number; idleDelayMs: number; recoveryLambda: number }} RotationOptions
 */

/**
 * @param {RotationState} state
 * @param {number} deltaSeconds
 * @param {RotationOptions} options
 * @returns {RotationState}
 */
export function stepAutoRotation(state, deltaSeconds, options) {
  if (state.interacting) {
    return { speed: 0, idleMs: 0, interacting: true };
  }

  const idleMs = state.idleMs + deltaSeconds * 1000;
  if (idleMs < options.idleDelayMs) {
    return { speed: 0, idleMs, interacting: false };
  }

  const blend = 1 - Math.exp(-options.recoveryLambda * deltaSeconds);
  const speed = Math.min(
    options.targetSpeed,
    state.speed + (options.targetSpeed - state.speed) * blend,
  );

  return { speed, idleMs, interacting: false };
}
