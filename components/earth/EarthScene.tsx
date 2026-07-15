"use client";

import { Preload } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Suspense } from "react";
import * as THREE from "three";
import type { EarthPerformanceProfile } from "./performance.js";
import { Atmosphere } from "./Atmosphere";
import { CinematicEntrance } from "./CinematicEntrance";
import { CloudLayer } from "./CloudLayer";
import { CosmicBackdrop } from "./CosmicBackdrop";
import { EarthControls } from "./EarthControls";
import { EarthGlobe } from "./EarthGlobe";
import { earthConfig } from "./earthConfig";
import { SunGlow } from "./SunGlow";
import type { EarthTuning } from "./types";

interface EarthSceneProps {
  performance: EarthPerformanceProfile;
  reducedMotion: boolean;
  tuning: EarthTuning;
}

function SceneContent({ performance, reducedMotion, tuning }: EarthSceneProps) {
  return (
    <>
      <CosmicBackdrop performance={performance} reducedMotion={reducedMotion} />
      <SunGlow />
      <ambientLight intensity={tuning.ambientIntensity} />
      <directionalLight
        color={tuning.keyLightColor}
        intensity={tuning.keyLightIntensity}
        position={earthConfig.lights.keyPosition}
      />
      <directionalLight
        color={earthConfig.lights.rimColor}
        intensity={earthConfig.lights.rimIntensity}
        position={earthConfig.lights.rimPosition}
      />

      <CinematicEntrance reducedMotion={reducedMotion}>
        <EarthGlobe segments={performance.segments} tuning={tuning} />
        <CloudLayer
          reducedMotion={reducedMotion}
          segments={performance.segments}
          tuning={tuning}
        />
        <Atmosphere segments={performance.segments} tuning={tuning} />
      </CinematicEntrance>
      <EarthControls autoRotateSpeed={tuning.autoRotateSpeed} reducedMotion={reducedMotion} />

      {performance.bloom && tuning.bloomIntensity > 0 ? (
        <EffectComposer multisampling={performance.tier === "high" ? 4 : 0}>
          <Bloom
            intensity={tuning.bloomIntensity}
            luminanceThreshold={earthConfig.bloom.luminanceThreshold}
            luminanceSmoothing={earthConfig.bloom.luminanceSmoothing}
            mipmapBlur
          />
        </EffectComposer>
      ) : null}
      <Preload all />
    </>
  );
}

export function EarthScene(props: EarthSceneProps) {
  const { performance, tuning } = props;

  return (
    <Canvas
      dpr={performance.dpr}
      camera={{
        fov: earthConfig.camera.fov,
        near: earthConfig.camera.near,
        far: earthConfig.camera.far,
        position: [0, 0, tuning.cameraDistance],
      }}
      gl={{
        alpha: false,
        antialias: performance.tier !== "low",
        powerPreference: performance.tier === "low" ? "low-power" : "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.96,
      }}
      shadows={false}
    >
      <Suspense fallback={null}>
        <SceneContent {...props} />
      </Suspense>
    </Canvas>
  );
}
