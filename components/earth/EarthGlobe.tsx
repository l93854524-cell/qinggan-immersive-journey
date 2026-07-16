"use client";

import { useTexture } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { earthConfig } from "./earthConfig";
import { earthFragmentShader, earthVertexShader } from "./shaders";
import type { EarthTuning } from "./types";

interface EarthGlobeProps {
  segments: number;
  tuning: EarthTuning;
}

export function EarthGlobe({ segments, tuning }: EarthGlobeProps) {
  const [sourceDayMap, sourceClearMap, sourceNightMap, sourceNormalMap] = useTexture([
    "/textures/earth/earth-day.webp",
    "/textures/earth/earth-clear.webp",
    "/textures/earth/earth-night.webp",
    "/textures/earth/earth-normal.webp",
  ]);

  const [dayMap, clearMap, nightMap, normalMap] = useMemo(() => {
    const day = sourceDayMap.clone();
    const clear = sourceClearMap.clone();
    const night = sourceNightMap.clone();
    const normal = sourceNormalMap.clone();

    day.colorSpace = THREE.SRGBColorSpace;
    clear.colorSpace = THREE.SRGBColorSpace;
    night.colorSpace = THREE.SRGBColorSpace;
    normal.colorSpace = THREE.NoColorSpace;
    for (const texture of [day, clear, night, normal]) {
      texture.wrapS = THREE.RepeatWrapping;
      texture.anisotropy = 4;
      texture.needsUpdate = true;
    }

    return [day, clear, night, normal];
  }, [sourceDayMap, sourceClearMap, sourceNightMap, sourceNormalMap]);

  const uniforms = useMemo(
    () => ({
      dayMap: { value: dayMap },
      clearDayMap: { value: clearMap },
      nightMap: { value: nightMap },
      normalMap: { value: normalMap },
      keyDirection: {
        value: new THREE.Vector3(...earthConfig.lights.shaderDirection).normalize(),
      },
      greenColor: { value: new THREE.Color(earthConfig.globe.greenHighlight) },
      greenIntensity: { value: tuning.greenHighlightIntensity },
      nightIntensity: { value: tuning.nightLightIntensity },
      ambientIntensity: { value: tuning.ambientIntensity },
      oceanLift: { value: tuning.oceanLift },
      twilightSoftness: { value: tuning.twilightSoftness },
      polarSuppression: { value: earthConfig.globe.polarSuppression },
      desertSuppression: { value: earthConfig.globe.desertSuppression },
      embeddedCloudMix: { value: tuning.embeddedCloudMix },
    }),
    [
      dayMap,
      clearMap,
      nightMap,
      normalMap,
      tuning.ambientIntensity,
      tuning.greenHighlightIntensity,
      tuning.nightLightIntensity,
      tuning.oceanLift,
      tuning.twilightSoftness,
      tuning.embeddedCloudMix,
    ],
  );

  return (
    <group
      position={tuning.earthPosition}
      rotation={[earthConfig.globe.axialTilt, earthConfig.globe.asiaRotation, 0]}
    >
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[earthConfig.globe.radius, segments, segments]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={earthVertexShader}
          fragmentShader={earthFragmentShader}
          toneMapped
        />
      </mesh>
    </group>
  );
}
