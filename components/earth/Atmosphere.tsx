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
      lightDirection: { value: new THREE.Vector3(-0.72, 0.58, 0.35).normalize() },
      backlightBias: { value: tuning.backlightBias },
    }),
    [tuning.atmosphereColor, tuning.atmosphereIntensity, tuning.backlightBias],
  );

  return (
    <group position={tuning.earthPosition}>
      {[earthConfig.atmosphere.radiusOffset, earthConfig.atmosphere.radiusOffset + 0.055].map(
        (offset, index) => (
          <mesh key={offset} renderOrder={3 + index}>
            <sphereGeometry
              args={[earthConfig.globe.radius + offset, segments, segments]}
            />
            <shaderMaterial
              uniforms={{ ...uniforms, layerOpacity: { value: index === 0 ? 1 : 0.24 } }}
              vertexShader={atmosphereVertexShader}
              fragmentShader={atmosphereFragmentShader}
              side={THREE.BackSide}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
        ),
      )}
    </group>
  );
}
