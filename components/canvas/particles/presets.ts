import type { ParticleFieldConfig } from "./useParticleField";

export const particleFieldPresets = {
  hero: {
    desktopCount: 1600,
    mobileCount: 650,
    bounds: { type: "sphere", radius: 6 },
    size: 0.03,
    opacity: 0.55,
    drift: 0.06,
    hoverAttraction: 0.4,
  },
  navbar: {
    desktopCount: 800,
    mobileCount: 350,
    bounds: { type: "box", size: [3, 1.5, 1] },
    size: 0.025,
    opacity: 0.7,
    drift: 0.05,
    hoverAttraction: 0.6,
  },
  navHover: {
    desktopCount: 900,
    mobileCount: 420,
    bounds: { type: "box", size: [4, 2.5, 2] },
    size: 0.035,
    opacity: 0.6,
    drift: 0.06,
    hoverAttraction: 0.5,
  },
  footer400: {
    desktopCount: 400,
    mobileCount: 220,
    bounds: { type: "box", size: [8, 2, 2] },
    size: 0.04,
    opacity: 0.65,
    drift: 0.05,
    hoverAttraction: 0.35,
  },
} satisfies Record<string, ParticleFieldConfig>;
