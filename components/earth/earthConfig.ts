export const earthConfig = {
  camera: {
    distance: 5.85,
    fov: 36,
    near: 0.1,
    far: 100,
  },
  globe: {
    radius: 1.42,
    position: [0.12, -0.13, 0] as [number, number, number],
    axialTilt: -0.035,
    asiaRotation: 2.58,
    roughness: 0.62,
    metalness: 0.02,
    bumpScale: 0.035,
    greenHighlight: "#43e49b",
    greenHighlightIntensity: 0.46,
    nightLightIntensity: 2.05,
    oceanLift: 0.52,
    twilightSoftness: 0.28,
    polarSuppression: 0.9,
    desertSuppression: 0.82,
    embeddedCloudMix: 0.32,
  },
  composition: {
    viewportHeightRatio: 0.63,
  },
  entrance: {
    durationSeconds: 2.8,
  },
  clouds: {
    radiusOffset: 0.018,
    opacity: 0.055,
    rotationSpeed: 0.012,
  },
  atmosphere: {
    radiusOffset: 0.044,
    color: "#78d7ff",
    violetColor: "#8ea7ff",
    intensity: 0.82,
    power: 4.8,
    backlightBias: 0.62,
  },
  lights: {
    ambientIntensity: 0.42,
    keyColor: "#dffaff",
    keyIntensity: 2.25,
    keyPosition: [-4, 3.5, 5] as [number, number, number],
    rimColor: "#80a8ff",
    rimIntensity: 0.58,
    rimPosition: [4, 2, -3] as [number, number, number],
  },
  motion: {
    autoRotateSpeed: 0.055,
    idleDelayMs: 2500,
    recoveryLambda: 1.5,
    dampingFactor: 0.055,
  },
  bloom: {
    intensity: 0.26,
    luminanceThreshold: 0.82,
    luminanceSmoothing: 0.16,
  },
} as const;

export type EarthConfig = typeof earthConfig;
