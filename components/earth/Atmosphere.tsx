"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { earthConfig } from "./earthConfig";
import { atmosphereFragmentShader, atmosphereVertexShader } from "./shaders";
import type { EarthTuning } from "./types";

interface AtmosphereProps {
  segments: number;
  tuning: EarthTuning;
}

export function Atmosphere({ segments, tuning }: AtmosphereProps) {
  const uniforms = useMemo(
    () => ({
      glowColor: { value: new THREE.Color(tuning.atmosphereColor) },
      violetColor: { value: new THREE.Color(earthConfig.atmosphere.violetColor) },
      intensity: { value: tuning.atmosphereIntensity },
      power: { value: earthConfig.atmosphere.power },
      lightDirection: {
        value: new THREE.Vector3(...earthConfig.lights.shaderDirection).normalize(),
      },
      backlightBias: { value: tuning.backlightBias },
    }),
    [tuning.atmosphereColor, tuning.atmosphereIntensity, tuning.backlightBias],
  );

  return (
    <mesh position={tuning.earthPosition} renderOrder={3}>
      <sphereGeometry
        args={[earthConfig.globe.radius + earthConfig.atmosphere.radiusOffset, segments, segments]}
      />
      <shaderMaterial
        uniforms={{ ...uniforms, layerOpacity: { value: 1 } }}
        vertexShader={atmosphereVertexShader}
        fragmentShader={atmosphereFragmentShader}
        side={THREE.BackSide}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}
