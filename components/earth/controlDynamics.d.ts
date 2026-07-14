export interface RotationState {
  speed: number;
  idleMs: number;
  interacting: boolean;
}

export interface RotationOptions {
  targetSpeed: number;
  idleDelayMs: number;
  recoveryLambda: number;
}

export function stepAutoRotation(
  state: RotationState,
  deltaSeconds: number,
  options: RotationOptions,
): RotationState;
