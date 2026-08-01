export function selectWindowCount(viewportWidth) {
  return viewportWidth < 768 ? 3 : 5;
}

export function selectIntroDuration({ reducedMotion, viewportWidth }) {
  if (reducedMotion) return 0.2;
  return viewportWidth < 768 ? 2.4 : 3.2;
}

export function shouldAnimateIntro({ reducedMotion, animationReady }) {
  return animationReady && !reducedMotion;
}

export function selectIntroPhase(progress) {
  const clamped = Math.min(1, Math.max(0, progress));
  if (clamped >= 1) return { kind: "complete" };
  if (clamped <= 0.6) {
    return { kind: "windows", visibleCount: Math.min(5, Math.ceil(clamped / 0.12)) };
  }
  return {
    kind: "expanding",
    progress: Math.round(((clamped - 0.6) / 0.4) * 1000) / 1000,
  };
}
