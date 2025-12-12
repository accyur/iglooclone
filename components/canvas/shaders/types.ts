import type * as THREE from "three";

export type UniformRecord = Record<string, unknown>;

export type ShaderModule<TUniforms extends UniformRecord = UniformRecord> = {
  name: string;
  vertex: string;
  fragment: string;
  uniforms: TUniforms;
};

export type ThreeUniforms<TUniforms extends UniformRecord> = {
  [K in keyof TUniforms]: THREE.IUniform<TUniforms[K]>;
};
