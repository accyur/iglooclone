import type { ShaderModule } from "./types";

export type ChromaticAberrationUniforms = {
  tDiffuse: unknown;
  uOffset: [number, number];
};

export const chromaticAberration: ShaderModule<ChromaticAberrationUniforms> = {
  name: "chromaticAberration",
  uniforms: {
    tDiffuse: null,
    uOffset: [0.0025, 0.0015],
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

    uniform sampler2D tDiffuse;
    uniform vec2 uOffset;

    varying vec2 vUv;

    void main() {
      vec2 off = uOffset;

      float r = texture2D(tDiffuse, vUv + off).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - off).b;

      gl_FragColor = vec4(r, g, b, 1.0);
    }
  `,
};
