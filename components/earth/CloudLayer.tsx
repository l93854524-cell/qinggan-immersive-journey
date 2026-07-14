"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { earthConfig } from "./earthConfig";
import type { EarthTuning } from "./types";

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
      <meshPhongMaterial
        map={cloudMap}
        alphaMap={cloudMap}
        color="#f4fbff"
        transparent
        opacity={earthConfig.clouds.opacity}
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </mesh>
  );
}
