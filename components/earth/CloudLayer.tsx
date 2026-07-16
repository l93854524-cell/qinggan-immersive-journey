"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { earthConfig } from "./earthConfig";
import type { EarthTuning } from "./types";

const cloudVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const cloudFragmentShader = /* glsl */ `
  uniform sampler2D cloudMap;
  uniform float cloudOpacity;
  uniform vec3 lightDirection;
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vec4 cloud = texture2D(cloudMap, vUv);
    float density = smoothstep(0.18, 0.9, cloud.a) * 0.72;
    float light = dot(normalize(vNormal), normalize(lightDirection)) * 0.5 + 0.5;
    vec3 shadowBlue = vec3(0.72, 0.83, 0.93);
    vec3 sunWhite = vec3(0.985, 0.997, 1.0);
    vec3 color = mix(shadowBlue, sunWhite, smoothstep(0.16, 0.82, light));
    gl_FragColor = vec4(color, density * cloudOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface CloudLayerProps {
  reducedMotion: boolean;
  segments: number;
  tuning: EarthTuning;
}

export function CloudLayer({ reducedMotion, segments, tuning }: CloudLayerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const sourceCloudMap = useTexture("/textures/earth/earth-clouds.webp");
  const cloudMap = useMemo(() => {
    const texture = sourceCloudMap.clone();
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.needsUpdate = true;
    return texture;
  }, [sourceCloudMap]);
  const uniforms = useMemo(
    () => ({
      cloudMap: { value: cloudMap },
      cloudOpacity: { value: earthConfig.clouds.opacity },
      lightDirection: {
        value: new THREE.Vector3(...earthConfig.lights.shaderDirection).normalize(),
      },
    }),
    [cloudMap],
  );

  useFrame((_, delta) => {
    if (!reducedMotion && meshRef.current) {
      meshRef.current.rotation.y += tuning.cloudRotationSpeed * delta;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={tuning.earthPosition}
      rotation={[earthConfig.globe.axialTilt, earthConfig.globe.asiaRotation + 0.02, 0]}
      renderOrder={2}
    >
      <sphereGeometry
        args={[
          earthConfig.globe.radius + earthConfig.clouds.radiusOffset,
          segments,
          segments,
        ]}
      />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={cloudVertexShader}
        fragmentShader={cloudFragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
        toneMapped
      />
    </mesh>
  );
}
