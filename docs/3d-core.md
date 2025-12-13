# 3D core (WebGL scene infrastructure)

## Entry point

- `components/canvas/SceneRoot` is the app-level entry point.
- It uses `next/dynamic(..., { ssr: false })` to avoid SSR/hydration issues when importing `three` / `@react-three/fiber`.

## Render layers / priorities

`components/canvas/SceneRoot/renderPriority.tsx` provides a small context (`useRenderPriority(layer)`) for consistent `useFrame(..., priority)` ordering:

- `hero` (background)
- `particles`
- `overlay`

## Background

- `Starfield` uses an `InstancedBufferGeometry` billboard quad approach.
- `VolumetricFog` is a low-cost large back-facing sphere combined with scene `fogExp2`.

## Particles

- `useParticleField` provides a pooled particle buffer (single `Float32Array` per field) and a small API for hover attraction.
- Presets live in `components/canvas/particles/presets.ts` (e.g. `footer400`).
- Device capability detection reduces particle counts on mobile and on lower-end devices.

## Performance safeguards

- DPR is clamped via `useDeviceCapabilities()` and passed to `<Canvas dpr={[1, dprMax]} />`.
- `antialias: false` by default (prefer postprocessing later if needed).
- `depthWrite: false` + additive blending for background points to reduce overdraw artifacts.
- Resource cleanup: custom `THREE.Material` / `THREE.BufferGeometry` instances are disposed on unmount.
- Reduced motion: `prefers-reduced-motion` switches R3F to `frameloop="demand"`.

## Shader modules

GLSL modules live in `components/canvas/shaders/*` and export TypeScript-safe `ShaderModule` objects.

`components/canvas/shaders/utils.ts` includes helpers for:

- typed uniform creation
- warmup compilation via `renderer.compileAsync` (when available)
