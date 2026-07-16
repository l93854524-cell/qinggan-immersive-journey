"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { stepAutoRotation, type RotationState } from "./controlDynamics.js";
import { earthConfig } from "./earthConfig";

interface EarthControlsProps {
  autoRotateSpeed: number;
  reducedMotion: boolean;
}

export function EarthControls({ autoRotateSpeed, reducedMotion }: EarthControlsProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const stateRef = useRef<RotationState>({ speed: 0, idleMs: 0, interacting: false });

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const handleStart = () => {
      stateRef.current = { speed: 0, idleMs: 0, interacting: true };
    };
    const handleEnd = () => {
      stateRef.current = { speed: 0, idleMs: 0, interacting: false };
    };

    controls.addEventListener("start", handleStart);
    controls.addEventListener("end", handleEnd);
    return () => {
      controls.removeEventListener("start", handleStart);
      controls.removeEventListener("end", handleEnd);
    };
  }, []);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    stateRef.current = stepAutoRotation(stateRef.current, delta, {
      targetSpeed: reducedMotion ? 0 : autoRotateSpeed,
      idleDelayMs: earthConfig.motion.idleDelayMs,
      recoveryLambda: earthConfig.motion.recoveryLambda,
    });
    controls.autoRotate = stateRef.current.speed > 0.00001;
    controls.autoRotateSpeed = stateRef.current.speed;
    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={earthConfig.motion.dampingFactor}
      enablePan={false}
      enableZoom={false}
      enableRotate
      minPolarAngle={Math.PI * 0.27}
      maxPolarAngle={Math.PI * 0.73}
      rotateSpeed={0.48}
      target={[0, -0.08, 0]}
    />
  );
}
