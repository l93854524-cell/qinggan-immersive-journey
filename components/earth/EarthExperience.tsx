"use client";

import { useProgress } from "@react-three/drei";
import { Leva, useControls } from "leva";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EarthFallback } from "./EarthFallback";
import { EarthScene } from "./EarthScene";
import { earthConfig } from "./earthConfig";
import { selectEarthPerformance, type EarthPerformanceProfile } from "./performance.js";
import type { EarthTuning } from "./types";
import { canUseWebGL } from "./webgl";
import styles from "./earthExperience.module.css";

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

interface EarthExperienceProps {
  onReady?: () => void;
}

function SceneLoading({ onReady }: EarthExperienceProps) {
  const { active, progress } = useProgress();
  const ready = !active && progress >= 100;

  useEffect(() => {
    if (ready) onReady?.();
  }, [onReady, ready]);

  return (
    <div className={styles.loading} data-ready={ready} role="status" aria-live="polite">
      加载地球场景
    </div>
  );
}

export function EarthExperience({ onReady }: EarthExperienceProps = {}) {
  const isDevelopment = process.env.NODE_ENV === "development";
  const [isClient, setIsClient] = useState(false);
  const [earthReady, setEarthReady] = useState(false);
  const didReportReady = useRef(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setIsClient(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const reportReady = useCallback(() => {
    if (didReportReady.current) return;
    didReportReady.current = true;
    setEarthReady(true);
    onReady?.();
  }, [onReady]);

  const capabilities = useMemo(() => {
    if (!isClient) {
      return {
        webglSupported: null as boolean | null,
        reducedMotion: false,
        performance: { tier: "low", dpr: 1, segments: 64, bloom: false } as EarthPerformanceProfile,
      };
    }

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = media.matches;
    const browserNavigator = navigator as NavigatorWithMemory;
    const forceFallback = new URLSearchParams(window.location.search).get("forceFallback") === "1";

    return {
      webglSupported: forceFallback ? false : canUseWebGL(),
      reducedMotion: reduce,
      performance: selectEarthPerformance({
        deviceMemory: browserNavigator.deviceMemory,
        hardwareConcurrency: navigator.hardwareConcurrency,
        pixelRatio: window.devicePixelRatio,
        reducedMotion: reduce,
      }),
    };
  }, [isClient]);
  const { webglSupported, reducedMotion, performance } = capabilities;

  const controls = useControls("Earth Prototype", {
    autoRotateSpeed: { value: earthConfig.motion.autoRotateSpeed, min: 0, max: 0.3, step: 0.005 },
    cloudRotationSpeed: { value: earthConfig.clouds.rotationSpeed, min: 0, max: 0.08, step: 0.001 },
    ambientIntensity: { value: earthConfig.lights.ambientIntensity, min: 0, max: 2, step: 0.01 },
    keyLightColor: earthConfig.lights.keyColor,
    keyLightIntensity: { value: earthConfig.lights.keyIntensity, min: 0, max: 6, step: 0.05 },
    greenHighlightIntensity: { value: earthConfig.globe.greenHighlightIntensity, min: 0, max: 1.5, step: 0.01 },
    nightLightIntensity: { value: earthConfig.globe.nightLightIntensity, min: 0, max: 2, step: 0.01 },
    oceanLift: { value: earthConfig.globe.oceanLift, min: 0, max: 1, step: 0.01 },
    twilightSoftness: { value: earthConfig.globe.twilightSoftness, min: 0.2, max: 1, step: 0.01 },
    embeddedCloudMix: { value: earthConfig.globe.embeddedCloudMix, min: 0, max: 1, step: 0.01 },
    atmosphereColor: earthConfig.atmosphere.color,
    atmosphereIntensity: { value: earthConfig.atmosphere.intensity, min: 0, max: 2, step: 0.01 },
    backlightBias: { value: earthConfig.atmosphere.backlightBias, min: 0, max: 1.5, step: 0.01 },
    bloomIntensity: { value: earthConfig.bloom.intensity, min: 0, max: 1.5, step: 0.01 },
    earthX: { value: earthConfig.globe.position[0], min: -2, max: 2, step: 0.01 },
    earthY: { value: earthConfig.globe.position[1], min: -2, max: 2, step: 0.01 },
    earthZ: { value: earthConfig.globe.position[2], min: -2, max: 2, step: 0.01 },
    cameraDistance: { value: earthConfig.camera.distance, min: 4.2, max: 7, step: 0.01 },
  });

  const tuning = useMemo<EarthTuning>(
    () => ({
      autoRotateSpeed: controls.autoRotateSpeed,
      cloudRotationSpeed: controls.cloudRotationSpeed,
      ambientIntensity: controls.ambientIntensity,
      keyLightColor: controls.keyLightColor,
      keyLightIntensity: controls.keyLightIntensity,
      greenHighlightIntensity: controls.greenHighlightIntensity,
      nightLightIntensity: controls.nightLightIntensity,
      oceanLift: controls.oceanLift,
      twilightSoftness: controls.twilightSoftness,
      embeddedCloudMix: controls.embeddedCloudMix,
      atmosphereColor: controls.atmosphereColor,
      atmosphereIntensity: controls.atmosphereIntensity,
      backlightBias: controls.backlightBias,
      bloomIntensity: controls.bloomIntensity,
      earthPosition: [controls.earthX, controls.earthY, controls.earthZ],
      cameraDistance: controls.cameraDistance,
    }),
    [controls],
  );

  useEffect(() => {
    if (webglSupported === false) reportReady();
  }, [reportReady, webglSupported]);

  if (webglSupported === false) {
    return (
      <div className={styles.experience} data-earth-ready={earthReady}>
        <EarthFallback />
      </div>
    );
  }

  return (
    <div
      className={styles.experience}
      data-earth-ready={earthReady}
      data-performance-tier={performance.tier}
    >
      <Leva hidden={!isDevelopment} collapsed />
      {webglSupported ? (
        <>
          <EarthScene performance={performance} reducedMotion={reducedMotion} tuning={tuning} />
          <SceneLoading onReady={reportReady} />
        </>
      ) : (
        <div className={styles.loading} role="status">加载地球场景</div>
      )}
    </div>
  );
}
