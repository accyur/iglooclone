"use client";

import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

import type { ShaderModule, ThreeUniforms, UniformRecord } from "./types";

export function createUniforms<TUniforms extends UniformRecord>(
  defaults: TUniforms,
): ThreeUniforms<TUniforms> {
  const uniforms = {} as ThreeUniforms<TUniforms>;

  (Object.keys(defaults) as Array<keyof TUniforms>).forEach((key) => {
    uniforms[key] = { value: defaults[key] } as THREE.IUniform<TUniforms[typeof key]>;
  });

  return uniforms;
}

export function useHotUniforms<TUniforms extends UniformRecord>(
  module: ShaderModule<TUniforms>,
  overrides?: Partial<TUniforms>,
) {
  const uniforms = useMemo(() => {
    return createUniforms({ ...module.uniforms, ...(overrides ?? {}) } as TUniforms);
  }, [module, overrides]);

  useEffect(() => {
    if (!overrides) return;

    Object.entries(overrides).forEach(([k, v]) => {
      const key = k as keyof TUniforms;
      const uniform = uniforms[key];
      if (!uniform) return;
      uniform.value = v as TUniforms[keyof TUniforms];
    });
  }, [overrides, uniforms]);

  return uniforms;
}

export function useAsyncShaderCompile(trigger?: unknown) {
  const { gl, scene, camera } = useThree();

  useEffect(() => {
    let cancelled = false;

    const renderer = gl as unknown as THREE.WebGLRenderer & {
      compileAsync?: (scene: THREE.Scene, camera: THREE.Camera) => Promise<void>;
    };

    const run = async () => {
      try {
        if (renderer.compileAsync) {
          await renderer.compileAsync(scene, camera);
        } else {
          renderer.compile(scene, camera);
        }
      } catch {
        if (!cancelled) {
          return;
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, trigger]);
}
