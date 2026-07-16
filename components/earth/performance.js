/**
 * @typedef {"low" | "balanced" | "high"} EarthPerformanceTier
 * @typedef {{
 *   deviceMemory?: number;
 *   hardwareConcurrency?: number;
 *   pixelRatio?: number;
 *   reducedMotion?: boolean;
 * }} EarthCapabilities
 * @typedef {{
 *   tier: EarthPerformanceTier;
 *   dpr: number;
 *   segments: number;
 *   bloom: boolean;
 * }} EarthPerformanceProfile
 */

/**
 * @param {EarthCapabilities} capabilities
 * @returns {EarthPerformanceProfile}
 */
export function selectEarthPerformance(capabilities) {
  const memory = capabilities.deviceMemory ?? 4;
  const cores = capabilities.hardwareConcurrency ?? 4;
  const pixelRatio = capabilities.pixelRatio ?? 1;

  if (memory <= 2 || cores <= 2) {
    return { tier: "low", dpr: 1, segments: 64, bloom: false };
  }

  if (memory >= 12 && cores >= 10) {
    return {
      tier: "high",
      dpr: Math.min(pixelRatio, 1.75),
      segments: 128,
      bloom: !capabilities.reducedMotion,
    };
  }

  return {
    tier: "balanced",
    dpr: Math.min(pixelRatio, 1.5),
    segments: 96,
    bloom: !capabilities.reducedMotion,
  };
}
