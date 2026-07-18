export type IntroState = "idle" | "transitioning" | "day-1-ready";

export interface ScenicScene {
  id: "grassland" | "desert" | "hero" | "lake" | "culture";
  role: "preview" | "hero";
  label: string;
  fallbackClass: string;
  media?: { type: "image" | "video"; src: string; poster?: string };
}
