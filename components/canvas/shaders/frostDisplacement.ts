import type { ShaderModule } from "./types";

export type FrostDisplacementUniforms = {
  uTime: number;
  uStrength: number;
  uScale: number;
  uColor: [number, number, number];
};

export const frostDisplacement: ShaderModule<FrostDisplacementUniforms> = {
  name: "frostDisplacement",
  uniforms: {
    uTime: 0,
    uStrength: 0.18,
    uScale: 2.2,
    uColor: [0.75, 0.88, 1.0],
  },
  vertex: /* glsl */ `
    precision highp float;

    uniform float uTime;
    uniform float uStrength;
    uniform float uScale;

    varying vec2 vUv;

    float hash(vec3 p) {
      p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }

    float noise(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);

      float n000 = hash(i + vec3(0.0, 0.0, 0.0));
      float n100 = hash(i + vec3(1.0, 0.0, 0.0));
      float n010 = hash(i + vec3(0.0, 1.0, 0.0));
      float n110 = hash(i + vec3(1.0, 1.0, 0.0));
      float n001 = hash(i + vec3(0.0, 0.0, 1.0));
      float n101 = hash(i + vec3(1.0, 0.0, 1.0));
      float n011 = hash(i + vec3(0.0, 1.0, 1.0));
      float n111 = hash(i + vec3(1.0, 1.0, 1.0));

      vec3 u = f * f * (3.0 - 2.0 * f);

      return mix(
        mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
        mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
        u.z
      );
    }

    void main() {
      vUv = uv;

      vec3 p = position;
      float n = noise(p * uScale + vec3(0.0, 0.0, uTime * 0.25));
      p += normal * (n - 0.5) * uStrength;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `,
  fragment: /* glsl */ `
    precision highp float;

    uniform vec3 uColor;

    varying vec2 vUv;

    void main() {
      float edge = smoothstep(0.0, 0.35, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
      vec3 col = mix(uColor * 0.65, uColor, edge);
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};
