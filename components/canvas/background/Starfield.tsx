"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createRng } from "../hooks/prng";

export type StarfieldProps = {
  count: number;
  radius?: number;
  minScale?: number;
  maxScale?: number;
  color?: THREE.ColorRepresentation;
  speed?: number;
};

const vertexShader = /* glsl */ `
  precision highp float;

  attribute vec3 position;
  attribute vec2 uv;
  attribute vec3 aOffset;
  attribute float aScale;
  attribute float aTwinkle;

  uniform float uTime;

  varying vec2 vUv;
  varying float vTwinkle;

  void main() {
    vUv = uv;
    vTwinkle = aTwinkle;

    vec4 mvPosition = modelViewMatrix * vec4(aOffset, 1.0);
    mvPosition.xy += position.xy * aScale;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform vec3 uColor;
  uniform float uTime;

  varying vec2 vUv;
  varying float vTwinkle;

  void main() {
    float d = length(vUv - 0.5);
    float shape = smoothstep(0.5, 0.0, d);

    float twinkle = 0.65 + 0.35 * sin(uTime * 1.25 + vTwinkle * 6.28318530718);
    float alpha = shape * twinkle;

    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function Starfield({
  count,
  radius = 48,
  minScale = 0.015,
  maxScale = 0.08,
  color = "#d6e6ff",
  speed = 0.15,
}: StarfieldProps) {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  const geometry = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1, 1, 1);

    const g = new THREE.InstancedBufferGeometry();
    g.copy(base as unknown as THREE.InstancedBufferGeometry);
    base.dispose();

    const offsets = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const twinkle = new Float32Array(count);

    const rng = createRng(Math.floor(radius * 1000) ^ count);

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;

      const r = radius * Math.cbrt(rng());
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);

      offsets[i3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      offsets[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      offsets[i3 + 2] = r * Math.cos(phi) - radius;

      scales[i] = THREE.MathUtils.lerp(minScale, maxScale, rng());
      twinkle[i] = rng();
    }

    g.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offsets, 3));
    g.setAttribute("aScale", new THREE.InstancedBufferAttribute(scales, 1));
    g.setAttribute("aTwinkle", new THREE.InstancedBufferAttribute(twinkle, 1));

    g.instanceCount = count;

    return g;
  }, [count, maxScale, minScale, radius]);

  const uniforms = useMemo(() => {
    return {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
    };
  }, [color]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const mat = materialRef.current;
    if (mat) {
      mat.uniforms.uTime.value = state.clock.getElapsedTime();
    }

    const mesh = meshRef.current;
    if (mesh) {
      mesh.rotation.y += delta * speed;
    }
  });

  return (
    <mesh ref={meshRef} frustumCulled={false}>
      <primitive attach="geometry" object={geometry} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
