"use client";

import { createContext, useContext, useMemo } from "react";

export type SceneLayer = "hero" | "particles" | "overlay";

export type RenderPriorityMap = Record<SceneLayer, number>;

const RenderPriorityContext = createContext<RenderPriorityMap | null>(null);

export function RenderPriorityProvider({
  children,
  priorities,
}: {
  children: React.ReactNode;
  priorities?: Partial<RenderPriorityMap>;
}) {
  const value = useMemo<RenderPriorityMap>(() => {
    return {
      hero: priorities?.hero ?? -2,
      particles: priorities?.particles ?? -1,
      overlay: priorities?.overlay ?? 1,
    };
  }, [priorities?.hero, priorities?.overlay, priorities?.particles]);

  return (
    <RenderPriorityContext.Provider value={value}>
      {children}
    </RenderPriorityContext.Provider>
  );
}

export function useRenderPriority(layer: SceneLayer, offset = 0): number {
  const priorities = useContext(RenderPriorityContext);
  const base = priorities?.[layer] ?? 0;

  return base + offset;
}
