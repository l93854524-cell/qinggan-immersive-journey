"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { EarthPerformanceProfile } from "./performance.js";

const vertexShader = /* glsl */ `
  varying vec3 vWorldDirection;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldDirection = normalize(worldPosition.xyz - cameraPosition);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float starStrength;
  varying vec3 vWorldDirection;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec3 direction = normalize(vWorldDirection);
    vec2 screen = direction.xy / max(0.25, abs(direction.z));
    float upperLight = pow(max(dot(direction, normalize(vec3(-0.72, 0.58, -0.35))), 0.0), 4.0);
    float earthHalo = pow(max(dot(direction, vec3(0.0, 0.0, -1.0)), 0.0), 24.0);
    float horizonMist = pow(max(0.0, 1.0 - abs(direction.y + 0.12)), 5.0);
    vec3 cobalt = vec3(0.018, 0.16, 0.35);
    vec3 azure = vec3(0.025, 0.39, 0.7);
    vec3 cyanMist = vec3(0.16, 0.68, 0.86);
    vec3 color = mix(cobalt, azure, smoothstep(-0.7, 0.65, direction.y) * 0.62);
    color += cyanMist * upperLight * 0.82;
    color += vec3(0.08, 0.48, 0.78) * earthHalo * 0.34;
    color += vec3(0.02, 0.18, 0.34) * horizonMist * 0.18;
    vec2 starGrid = screen * 210.0;
    vec2 starCell = floor(starGrid);
    vec2 starLocal = fract(starGrid) - 0.5;
    float starSeed = hash(starCell);
    float starDot = 1.0 - smoothstep(0.025, 0.11, length(starLocal));
    float star = step(0.9992, starSeed) * starDot * starStrength;
    color += vec3(0.62, 0.82, 1.0) * star * (0.22 + upperLight);
    float grain = hash(gl_FragCoord.xy) - 0.5;
    color += grain * 0.008;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

interface CosmicBackdropProps {
  performance: EarthPerformanceProfile;
  reducedMotion: boolean;
}

export function CosmicBackdrop({ performance, reducedMotion }: CosmicBackdropProps) {
  const uniforms = useMemo(
    () => ({
      starStrength: {
        value: performance.tier === "low" || reducedMotion ? 0.03 : 0.14,
      },
    }),
    [performance.tier, reducedMotion],
  );

  return (
    <mesh scale={32} renderOrder={-10}>
      <sphereGeometry args={[1, 32, 24]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        toneMapped={false}
      />
    </mesh>
  );
}
