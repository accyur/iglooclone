import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';

// Define the shader material
const IceMaterial = shaderMaterial(
  {
    uTime: 0,
    uGrowth: 0,
    uColor: new THREE.Color('#aaddff'),
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    varying float vRandom;
    attribute float aRandom;
    uniform float uTime;
    uniform float uGrowth;

    void main() {
      vUv = uv;
      vRandom = aRandom;
      
      // Scale based on growth and randomness
      float scale = smoothstep(0.0, 1.0, (uGrowth - aRandom) * 2.0);
      
      vec3 pos = position * scale;
      
      // Slight rotation/movement
      float angle = uTime * 0.1 + aRandom * 10.0;
      float c = cos(angle);
      float s = sin(angle);
      mat3 rotation = mat3(
        c, 0.0, s,
        0.0, 1.0, 0.0,
        -s, 0.0, c
      );
      
      vec3 transformed = rotation * pos;
      
      // Instance matrix is applied automatically by InstancedMesh if we use instanceMatrix
      // But here we are just modifying the geometry, we need to apply the instanceMatrix
      // React-three-fiber handles instanced mesh automatically if we pass args
      
      gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(transformed, 1.0);
    }
  `,
  // Fragment Shader
  `
    varying vec2 vUv;
    varying float vRandom;
    uniform vec3 uColor;
    uniform float uGrowth;

    void main() {
      // Ice texture effect using noise-like math (simplified)
      float noise = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453);
      
      float opacity = 0.6 + 0.4 * noise;
      
      // Edges are brighter
      float edge = 1.0 - smoothstep(0.0, 0.1, min(vUv.x, min(vUv.y, min(1.0-vUv.x, 1.0-vUv.y))));
      
      vec3 color = mix(uColor, vec3(1.0), edge * 0.5);
      
      gl_FragColor = vec4(color, opacity);
    }
  `
);

extend({ IceMaterial });

// Add type definition for the custom element
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      iceMaterial: any;
    }
  }
}

interface IceGrowthProps {
  progress: number; // 0 to 1
}

type IceMaterialType = THREE.ShaderMaterial & {
  uTime: number;
  uGrowth: number;
  uColor: THREE.Color;
}

export const IceGrowth: React.FC<IceGrowthProps> = ({ progress }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<IceMaterialType>(null);
  const count = 200;

  // Generate random positions and data
  const { positions, randoms } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count);
    
    for (let i = 0; i < count; i++) {
      // Spiral distribution
      const r = Math.sqrt(i) * 0.5;
      const theta = i * 2.5;
      
      const x = r * Math.cos(theta);
      // eslint-disable-next-line react-hooks/purity
      const y = (Math.random() - 0.5) * 5;
      const z = r * Math.sin(theta);
      
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      
      // eslint-disable-next-line react-hooks/purity
      randoms[i] = Math.random();
    }
    
    return { positions, randoms };
  }, []);

  useFrame((state, delta) => {
    if (materialRef.current) {
      materialRef.current.uTime += delta;
      // We can also drive uGrowth here if we want continuous animation,
      // but we'll control it via props/GSAP
      materialRef.current.uGrowth = THREE.MathUtils.lerp(materialRef.current.uGrowth, progress, 0.1);
    }
  });

  useEffect(() => {
    if (meshRef.current) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < count; i++) {
        dummy.position.set(
          positions[i * 3],
          positions[i * 3 + 1],
          positions[i * 3 + 2]
        );
        dummy.rotation.set(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        );
        const scale = 0.5 + Math.random() * 0.5;
        dummy.scale.set(scale, scale * 2, scale);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
      }
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [positions]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[0.2, 0]}>
        <instancedBufferAttribute
          attach="attributes-aRandom"
          args={[randoms, 1]}
        />
      </octahedronGeometry>
      {/* @ts-expect-error - IceMaterial is a custom element */}
      <iceMaterial ref={materialRef} transparent side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
    </instancedMesh>
  );
};
