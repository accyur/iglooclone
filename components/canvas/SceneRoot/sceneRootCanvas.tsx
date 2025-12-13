"use client";

import { AdaptiveDpr } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useMemo } from "react";

import { Starfield } from "../background/Starfield";
import { VolumetricFog } from "../background/VolumetricFog";
import { useDeviceCapabilities } from "../hooks/useDeviceCapabilities";
import { ParticleField } from "../particles/ParticleField";
import { particleFieldPresets } from "../particles/presets";
import { RenderPriorityProvider } from "./renderPriority";

import type { SceneRootProps } from "./index";

export default function SceneRootCanvas({ className }: SceneRootProps) {
  const { isMobile, dprMax, prefersReducedMotion } = useDeviceCapabilities();

  const dpr = useMemo(() => {
    return [1, dprMax] as [number, number];
  }, [dprMax]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 ${className ?? ""}`}
    >
      <Canvas
        dpr={dpr}
        frameloop={prefersReducedMotion ? "demand" : "always"}
        camera={{ position: [0, 0, 10], fov: 50, near: 0.1, far: 200 }}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: "high-performance",
        }}
      >
        <RenderPriorityProvider>
          <color attach="background" args={["#04060b"]} />
          <fogExp2 attach="fog" args={["#090c16", isMobile ? 0.085 : 0.055]} />

          <ambientLight intensity={0.35} />
          <directionalLight position={[3, 4, 8]} intensity={0.75} />

          <Suspense fallback={null}>
            <AdaptiveDpr pixelated />

            {/* Background starfield */}
            <Starfield count={isMobile ? 700 : 1700} radius={55} />
            <VolumetricFog />
            
            {/* Main hero particle field */}
            <ParticleField {...particleFieldPresets.hero} />
            
            {/* Additional decorative particle layers */}
            {!isMobile && <ParticleField {...particleFieldPresets.navHover} />}
          </Suspense>
        </RenderPriorityProvider>
      </Canvas>
    </div>
  );
}
