"use client";

import * as THREE from "three";

import { ParticleFieldConfig, useParticleField } from "./useParticleField";

export type ParticleFieldProps = ParticleFieldConfig & {
  position?: THREE.Vector3Tuple;
};

export function ParticleField({ position = [0, 0, 0], ...config }: ParticleFieldProps) {
  const { pointsRef, geometry, material } = useParticleField(config);

  return (
    <points ref={pointsRef} position={position} frustumCulled={false}>
      <primitive attach="geometry" object={geometry} />
      <primitive attach="material" object={material} />
    </points>
  );
}
