"use client";

import { useFrame } from "@react-three/fiber";
import { type ReactNode, useRef } from "react";
import * as THREE from "three";
import { cinematicEntranceProgress } from "./entranceDynamics.js";

interface CinematicEntranceProps {
  children: ReactNode;
  reducedMotion: boolean;
}

export function CinematicEntrance({ children, reducedMotion }: CinematicEntranceProps) {
  const groupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    elapsedRef.current += Math.min(delta, 0.1);
    const progress = cinematicEntranceProgress(elapsedRef.current, reducedMotion);
    const scale = THREE.MathUtils.lerp(0.91, 1, progress);
    group.scale.setScalar(scale);
    group.position.y = THREE.MathUtils.lerp(-0.09, 0, progress);
  });

  return <group ref={groupRef}>{children}</group>;
}
