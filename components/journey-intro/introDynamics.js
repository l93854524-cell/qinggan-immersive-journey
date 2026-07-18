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
