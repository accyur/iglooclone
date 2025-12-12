"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export type VolumetricFogProps = {
  color?: THREE.ColorRepresentation;
  opacity?: number;
  scale?: number;
  speed?: number;
};

export function VolumetricFog({
  color = "#0b1020",
  opacity = 0.18,
  scale = 70,
  speed = 0.03,
}: VolumetricFogProps) {
  const meshRef = useRef<THREE.Mesh | null>(null);

  const material = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      side: THREE.BackSide,
    });
  }, [color, opacity]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    mesh.rotation.y += delta * speed;
    mesh.rotation.x += delta * speed * 0.5;
  });

  return (
    <mesh ref={meshRef} scale={scale}>
      <sphereGeometry args={[1, 48, 48]} />
      <primitive attach="material" object={material} />
    </mesh>
  );
}
