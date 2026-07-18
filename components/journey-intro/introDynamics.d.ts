export function selectWindowCount(viewportWidth: number): 3 | 5;
export function selectIntroDuration(options: {
  reducedMotion: boolean;
  viewportWidth: number;
}): number;
export function shouldAnimateIntro(options: {
  reducedMotion: boolean;
  animationReady: boolean;
}): boolean;
