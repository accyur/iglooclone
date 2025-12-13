"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createRng } from "../hooks/prng";
import { useDeviceCapabilities } from "../hooks/useDeviceCapabilities";

export type ParticleFieldBounds =
  | { type: "box"; size: [number, number, number] }
  | { type: "sphere"; radius: number };

export type ParticleFieldConfig = {
  desktopCount: number;
  mobileCount: number;
  maxCount?: number;
  bounds: ParticleFieldBounds;

  color?: THREE.ColorRepresentation;
  size?: number;
  opacity?: number;

  drift?: number;
  hoverAttraction?: number;
};

export type ParticleFieldAPI = {
  setHoverTarget: (target: { x: number; y: number; z: number } | null) => void;
};

type Rng = () => number;

function randomInBounds(bounds: ParticleFieldBounds, rng: Rng, out: THREE.Vector3) {
  if (bounds.type === "sphere") {
    const r = bounds.radius * Math.cbrt(rng());
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    out.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi),
    );
    return;
  }

  const [sx, sy, sz] = bounds.size;
  out.set((rng() - 0.5) * sx, (rng() - 0.5) * sy, (rng() - 0.5) * sz);
}

export function useParticleField(config: ParticleFieldConfig) {
  const { isMobile, particleBudget, prefersReducedMotion } = useDeviceCapabilities();

  const count = useMemo(() => {
    const desired = isMobile ? config.mobileCount : config.desktopCount;
    return Math.max(0, Math.min(desired, particleBudget));
  }, [config.desktopCount, config.mobileCount, isMobile, particleBudget]);

  const maxCount = Math.max(config.maxCount ?? count, count);

  const pointsRef = useRef<THREE.Points | null>(null);

  const hoverTargetRef = useRef<{ x: number; y: number; z: number } | null>(null);
  const api = useMemo<ParticleFieldAPI>(() => {
    return {
      setHoverTarget: (target) => {
        hoverTargetRef.current = target;
      },
    };
  }, []);

  const buffers = useMemo(() => {
    const geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(maxCount * 3);
    const velocity = new Float32Array(maxCount * 3);

    const seed =
      config.bounds.type === "sphere"
        ? Math.floor(config.bounds.radius * 1000) ^ maxCount
        : Math.floor(config.bounds.size[0] * 1000) ^
          Math.floor(config.bounds.size[1] * 1000) ^
          Math.floor(config.bounds.size[2] * 1000) ^
          maxCount;

    const rng = createRng(seed);

    const v = new THREE.Vector3();
    for (let i = 0; i < maxCount; i += 1) {
      randomInBounds(config.bounds, rng, v);

      const i3 = i * 3;
      positions[i3 + 0] = v.x;
      positions[i3 + 1] = v.y;
      positions[i3 + 2] = v.z;

      velocity[i3 + 0] = (rng() - 0.5) * 0.02;
      velocity[i3 + 1] = (rng() - 0.5) * 0.02;
      velocity[i3 + 2] = (rng() - 0.5) * 0.02;
    }

    const positionAttr = new THREE.BufferAttribute(positions, 3);
    geometry.setAttribute("position", positionAttr);
    geometry.setDrawRange(0, count);

    return { geometry, positionAttr, positions, velocity };
  }, [config.bounds, count, maxCount]);

  const buffersRef = useRef(buffers);
  useEffect(() => {
    buffersRef.current = buffers;
  }, [buffers]);

  const material = useMemo(() => {
    return new THREE.PointsMaterial({
      color: config.color ?? "#a9d3ff",
      size: config.size ?? 0.025,
      transparent: true,
      opacity: config.opacity ?? 0.75,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [config.color, config.opacity, config.size]);

  useEffect(() => {
    buffers.geometry.setDrawRange(0, count);
  }, [buffers.geometry, count]);

  useEffect(() => {
    return () => {
      buffers.geometry.dispose();
      material.dispose();
    };
  }, [buffers.geometry, material]);

  useFrame((state, delta) => {
    if (prefersReducedMotion) return;

    const { positions, velocity, positionAttr } = buffersRef.current;

    const drift = config.drift ?? 0.06;
    const attraction = config.hoverAttraction ?? 0.35;
    const target = hoverTargetRef.current;

    const t = state.clock.getElapsedTime();

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;

      const vx = velocity[i3 + 0];
      const vy = velocity[i3 + 1];
      const vz = velocity[i3 + 2];

      positions[i3 + 0] += vx * drift;
      positions[i3 + 1] += vy * drift;
      positions[i3 + 2] += vz * drift;

      if (target) {
        // Convert normalized device coordinates back to 3D space based on bounds type
        let targetX = 0;
        let targetY = 0;
        let targetZ = 0;

        if (config.bounds.type === "box") {
          const [sx, sy, sz] = config.bounds.size;
          targetX = ((target.x + 1) / 2) * sx - sx / 2;
          targetY = ((target.y + 1) / 2) * sy - sy / 2;
          targetZ = ((target.z || 0) / 2) * sz;
        } else if (config.bounds.type === "sphere") {
          // For sphere bounds, convert to spherical coordinates
          const radius = config.bounds.radius;
          const theta = (target.x + 1) * Math.PI; // 0 to 2π
          const phi = (target.y + 1) * Math.PI / 2; // 0 to π/2
          
          targetX = radius * Math.sin(phi) * Math.cos(theta);
          targetY = radius * Math.cos(phi);
          targetZ = radius * Math.sin(phi) * Math.sin(theta);
        }

        const dx = targetX - positions[i3 + 0];
        const dy = targetY - positions[i3 + 1];
        const dz = targetZ - positions[i3 + 2];

        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 9) {
          const k = (1 / (1 + d2)) * attraction * delta;
          positions[i3 + 0] += dx * k;
          positions[i3 + 1] += dy * k;
          positions[i3 + 2] += dz * k;
        }
      }

      if (config.bounds.type === "sphere") {
        const r2 =
          positions[i3 + 0] * positions[i3 + 0] +
          positions[i3 + 1] * positions[i3 + 1] +
          positions[i3 + 2] * positions[i3 + 2];
        const maxR = config.bounds.radius;
        if (r2 > maxR * maxR) {
          positions[i3 + 0] *= 0.9;
          positions[i3 + 1] *= 0.9;
          positions[i3 + 2] *= 0.9;
        }
      }
    }

    positionAttr.needsUpdate = true;

    const points = pointsRef.current;
    if (points) {
      points.rotation.y = t * 0.03;
    }
  });

  return { pointsRef, geometry: buffers.geometry, material, count, api };
}
