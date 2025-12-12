import type { ShaderModule } from "./types";

export type IceGrowthDisplacementUniforms = {
  uTime: number;
  uProgress: number;
  uStrength: number;
  uScale: number;
  uColor: [number, number, number];
};

export const iceGrowthDisplacement: ShaderModule<IceGrowthDisplacementUniforms> = {
  name: "iceGrowthDisplacement",
  uniforms: {
    uTime: 0,
    uProgress: 0,
    uStrength: 0.22,
    uScale: 3.0,
    uColor: [0.72, 0.9, 1.0],
  },
  vertex: /* glsl */ `
    precision highp float;

    uniform float uTime;
    uniform float uProgress;
    uniform float uStrength;
    uniform float uScale;

    varying float vMask;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);

      float a = hash(i + vec2(0.0, 0.0));
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));

      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }

    void main() {
      vec3 p = position;

      float n = noise(p.xy * uScale + uTime * 0.05);
      float growth = smoothstep(uProgress - 0.1, uProgress + 0.1, n);

      vMask = growth;

      p += normal * (n - 0.5) * uStrength * growth;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `,
  fragment: /* glsl */ `
    precision highp float;

    uniform vec3 uColor;
    varying float vMask;

    void main() {
      vec3 col = mix(vec3(0.02, 0.05, 0.08), uColor, vMask);
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};
