export function selectWindowCount(viewportWidth: number): 3 | 5;
export function selectIntroDuration(options: {
  reducedMotion: boolean;
  viewportWidth: number;
}): number;
export function shouldAnimateIntro(options: {
  reducedMotion: boolean;
  animationReady: boolean;
}): boolean;
export function selectIntroPhase(progress: number):
  | { kind: "windows"; visibleCount: number }
  | { kind: "expanding"; progress: number }
  | { kind: "complete" };
