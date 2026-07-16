export function cinematicEntranceProgress(elapsedSeconds, reducedMotion) {
  if (reducedMotion) return 1;
  const t = Math.min(1, Math.max(0, elapsedSeconds / 2.8));
  return t * t * (3 - 2 * t);
}
