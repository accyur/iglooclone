"use client";

import { useMemo } from "react";

export type DeviceCapabilities = {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  dprMax: number;
  particleBudget: number;
};

function computeIsMobile(): boolean {
  if (typeof window === "undefined") return false;

  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const smallViewport = window.matchMedia?.("(max-width: 768px)").matches ?? false;

  return coarse || smallViewport;
}

function computeReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function computeDprMax(isMobile: boolean): number {
  if (typeof window === "undefined") return 1;

  const dpr = window.devicePixelRatio ?? 1;
  const cap = isMobile ? 1.5 : 2;
  return Math.min(dpr, cap);
}

function computeParticleBudget(isMobile: boolean): number {
  if (typeof navigator === "undefined") return isMobile ? 600 : 2000;

  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency ?? 4;

  const base = isMobile ? 800 : 2400;
  const memoryFactor = typeof memory === "number" ? Math.min(Math.max(memory / 4, 0.5), 2) : 1;
  const coreFactor = Math.min(Math.max(cores / 8, 0.5), 1.5);

  return Math.round(base * memoryFactor * coreFactor);
}

export function useDeviceCapabilities(): DeviceCapabilities {
  return useMemo(() => {
    const isMobile = computeIsMobile();
    const prefersReducedMotion = computeReducedMotion();

    return {
      isMobile,
      prefersReducedMotion,
      dprMax: computeDprMax(isMobile),
      particleBudget: computeParticleBudget(isMobile),
    };
  }, []);
}
