import type { ShaderModule } from "./types";

export type SdfGlitchTextUniforms = {
  tMap: unknown;
  uTime: number;
  uColor: [number, number, number];
  uThreshold: number;
  uSoftness: number;
  uGlitchStrength: number;
};

export const sdfGlitchText: ShaderModule<SdfGlitchTextUniforms> = {
  name: "sdfGlitchText",
  uniforms: {
    tMap: null,
    uTime: 0,
    uColor: [0.92, 0.97, 1.0],
    uThreshold: 0.5,
    uSoftness: 0.12,
    uGlitchStrength: 0.035,
  },
  vertex: /* glsl */ `
    precision highp float;

    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragment: /* glsl */ `
    precision highp float;

    uniform sampler2D tMap;
    uniform float uTime;
    uniform vec3 uColor;
    uniform float uThreshold;
    uniform float uSoftness;
    uniform float uGlitchStrength;

    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      float line = floor(vUv.y * 120.0);
      float n = rand(vec2(line, floor(uTime * 24.0)));

      vec2 glitchUv = vUv;
      glitchUv.x += (n - 0.5) * uGlitchStrength;

      float sdf = texture2D(tMap, glitchUv).r;
      float alpha = smoothstep(uThreshold - uSoftness, uThreshold + uSoftness, sdf);

      gl_FragColor = vec4(uColor, alpha);
    }
  `,
};
