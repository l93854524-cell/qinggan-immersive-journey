export const earthConfig = {
  camera: {
    distance: 5.4,
    fov: 36,
    near: 0.1,
    far: 100,
  },
  globe: {
    radius: 1.46,
    position: [0, -0.12, 0] as [number, number, number],
    axialTilt: 0.08,
    asiaRotation: 2.68,
    roughness: 0.62,
    metalness: 0.02,
    bumpScale: 0.035,
    greenHighlight: "#43e49b",
    greenHighlightIntensity: 0.42,
    nightLightIntensity: 0.46,
  },
  clouds: {
    radiusOffset: 0.018,
    opacity: 0.58,
    rotationSpeed: 0.012,
  },
  atmosphere: {
    radiusOffset: 0.045,
    color: "#90b9ff",
    violetColor: "#a28cff",
    intensity: 0.48,
    power: 3.6,
  },
  lights: {
    ambientIntensity: 0.38,
    keyColor: "#d9f4ff",
    keyIntensity: 2.35,
    keyPosition: [-4, 3.5, 5] as [number, number, number],
    rimColor: "#80a8ff",
    rimIntensity: 1.1,
    rimPosition: [4, 2, -3] as [number, number, number],
  },
  motion: {
    autoRotateSpeed: 0.055,
    idleDelayMs: 2500,
    recoveryLambda: 1.5,
    dampingFactor: 0.055,
  },
  bloom: {
    intensity: 0.32,
    luminanceThreshold: 0.72,
    luminanceSmoothing: 0.16,
  },
} as const;

export type EarthConfig = typeof earthConfig;
