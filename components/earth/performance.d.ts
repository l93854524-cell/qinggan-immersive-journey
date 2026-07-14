export type EarthPerformanceTier = "low" | "balanced" | "high";

export interface EarthCapabilities {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  pixelRatio?: number;
  reducedMotion?: boolean;
}

export interface EarthPerformanceProfile {
  tier: EarthPerformanceTier;
  dpr: number;
  segments: number;
  bloom: boolean;
}

export function selectEarthPerformance(
  capabilities: EarthCapabilities,
): EarthPerformanceProfile;
