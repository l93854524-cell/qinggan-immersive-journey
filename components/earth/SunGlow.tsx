"use client";

import { useMemo } from "react";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float distanceToSun = length(p);
    float core = exp(-distanceToSun * distanceToSun * 148.0) * 0.64;
    float halo = exp(-distanceToSun * distanceToSun * 15.0) * 0.15;
    float rays = pow(max(0.0, cos(atan(p.y, p.x) * 10.0)), 18.0) *
      exp(-distanceToSun * 5.2) * 0.022;
    float alpha = core + halo + rays;
    vec3 color = mix(vec3(0.32, 0.73, 1.0), vec3(0.98, 0.995, 1.0), core);
    gl_FragColor = vec4(color * alpha, alpha * 0.46);
    #include <colorspace_fragment>
  }
`;

export function SunGlow() {
  const uniforms = useMemo(() => ({}), []);

  return (
    <mesh position={[-1.18, 1.02, -0.8]} renderOrder={-1}>
      <planeGeometry args={[3.9, 3.9]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        depthTest
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}
