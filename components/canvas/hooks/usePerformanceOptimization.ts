"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import * as THREE from "three";
import { useDeviceCapabilities } from "./useDeviceCapabilities";

// RequestAnimationFrame throttling hook
export function useRAFThrottle(fps: number = 60) {
  const requestRef = useRef<number | undefined>(undefined);
  const previousTimeRef = useRef<number>(0);
  const [isRunning, setIsRunning] = useState(false);
  
  const throttledCallback = useCallback((time: number) => {
    if (previousTimeRef.current !== undefined) {
      const deltaTime = time - previousTimeRef.current;
      
      // Only execute if enough time has passed (throttling)
      if (deltaTime >= 1000 / fps) {
        previousTimeRef.current = time;
        return true; // Indicates the callback should execute
      }
    } else {
      previousTimeRef.current = time;
      return true; // First frame always executes
    }
    
    return false; // Indicates the callback should be skipped
  }, [fps]);
  
  const start = useCallback(() => {
    setIsRunning(true);
  }, []);
  
  const stop = useCallback(() => {
    setIsRunning(false);
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
  }, []);
  
  const loop = useCallback((callback: () => void) => {
    if (!isRunning) return;
    
    const animate = (time: number) => {
      if (throttledCallback(time)) {
        callback();
      }
      
      if (isRunning) {
        requestRef.current = requestAnimationFrame(animate);
      }
    };
    
    requestRef.current = requestAnimationFrame(animate);
  }, [isRunning, throttledCallback]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, []);
  
  return { loop, start, stop, isRunning };
}

// Particle pooling system for memory efficiency
export class ParticlePool {
  private pool: THREE.Object3D[] = [];
  private active: THREE.Object3D[] = [];
  
  constructor(private factory: () => THREE.Object3D, private maxSize: number = 1000) {}
  
  get(): THREE.Object3D | null {
    if (this.pool.length > 0) {
      const particle = this.pool.pop()!;
      this.active.push(particle);
      return particle;
    }
    
    if (this.active.length < this.maxSize) {
      const particle = this.factory();
      this.active.push(particle);
      return particle;
    }
    
    return null; // Pool exhausted
  }
  
  release(particle: THREE.Object3D) {
    const index = this.active.indexOf(particle);
    if (index > -1) {
      this.active.splice(index, 1);
      this.pool.push(particle);
    }
  }
  
  clear() {
    this.pool.push(...this.active);
    this.active.length = 0;
  }
  
  getActiveCount(): number {
    return this.active.length;
  }
  
  getPoolSize(): number {
    return this.pool.length;
  }
}

// Particle pooling hook
export function useParticlePool(
  factory: () => THREE.Object3D,
  maxSize: number = 1000
) {
  const poolRef = useRef<ParticlePool | undefined>(undefined);
  
  useEffect(() => {
    poolRef.current = new ParticlePool(factory, maxSize);
    
    return () => {
      poolRef.current?.clear();
    };
  }, [factory, maxSize]);
  
  const getParticle = useCallback(() => {
    return poolRef.current?.get();
  }, []);
  
  const releaseParticle = useCallback((particle: THREE.Object3D) => {
    poolRef.current?.release(particle);
  }, []);
  
  const getStats = useCallback(() => {
    return {
      active: poolRef.current?.getActiveCount() || 0,
      poolSize: poolRef.current?.getPoolSize() || 0,
    };
  }, []);
  
  return { getParticle, releaseParticle, getStats };
}

// Async shader compilation with error handling
export async function compileShader(
  gl: WebGLRenderingContext,
  source: string,
  type: number
): Promise<WebGLShader> {
  return new Promise((resolve, reject) => {
    const shader = gl.createShader(type);
    if (!shader) {
      reject(new Error("Failed to create shader"));
      return;
    }
    
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      reject(new Error(`Shader compilation failed: ${error}`));
      return;
    }
    
    resolve(shader);
  });
}

// WebGL context creation with fallbacks
export function createWebGLContext(canvas: HTMLCanvasElement): WebGLRenderingContext | null {
  const contexts = [
    'webgl2',
    'webgl',
    'experimental-webgl',
    'moz-webgl',
    'webkit-3d'
  ];
  
  for (const contextName of contexts) {
    try {
      const context = canvas.getContext(contextName, {
        alpha: true,
        antialias: false,
        depth: true,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance'
      });
      
      if (context) {
        return context as WebGLRenderingContext;
      }
    } catch (e) {
      console.warn(`Failed to create ${contextName} context:`, e);
    }
  }
  
  return null;
}

// Performance monitoring hook
export function usePerformanceMonitor() {
  const { isMobile, dprMax, prefersReducedMotion } = useDeviceCapabilities();
  const [fps, setFps] = useState(0);
  const [memoryUsage, setMemoryUsage] = useState(0);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef<number>(0);
  
  useEffect(() => {
    if (prefersReducedMotion) return;
    
    const measurePerformance = () => {
      frameCountRef.current++;
      
      const now = performance.now();
      const delta = now - lastTimeRef.current;
      
      if (delta >= 1000) { // Measure every second
        const currentFps = Math.round((frameCountRef.current * 1000) / delta);
        setFps(currentFps);
        
        // Memory usage (if available)
        if ('memory' in performance) {
          const memory = performance as unknown as {
            memory: {
              usedJSHeapSize: number;
            };
          };
          setMemoryUsage(Math.round(memory.memory.usedJSHeapSize / 1024 / 1024)); // MB
        }
        
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }
      
      requestAnimationFrame(measurePerformance);
    };
    
    requestAnimationFrame(measurePerformance);
    
    return () => {
      // Cleanup handled by requestAnimationFrame lifecycle
    };
  }, [prefersReducedMotion]);
  
  return { fps, memoryUsage, isMobile, dprMax, prefersReducedMotion };
}

// Component-level performance optimization
export function useComponentOptimization(componentName: string) {
  const [renderCount, setRenderCount] = useState(0);
  const renderCountRef = useRef(0);
  
  // Track render count for debugging
  useEffect(() => {
    renderCountRef.current++;
    setRenderCount(renderCountRef.current);
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`${componentName} rendered ${renderCountRef.current} times`);
    }
  }, [componentName]); // Add componentName to dependencies
  
  // Cleanup tracking
  useEffect(() => {
    const currentCount = renderCountRef.current;
    
    return () => {
      if (process.env.NODE_ENV === 'development') {
        console.log(`${componentName} unmounted after ${currentCount} renders`);
      }
    };
  }, [componentName]);
  
  return { renderCount };
}

// Memory usage monitoring for mobile devices
export function useMobileMemoryMonitor() {
  const [memoryInfo, setMemoryInfo] = useState<{
    usedJSHeapSize?: number;
    totalJSHeapSize?: number;
    jsHeapSizeLimit?: number;
  }>({});
  
  useEffect(() => {
    if (!('memory' in performance) || window.innerWidth > 768) {
      return; // Only monitor on mobile and if memory API is available
    }
    
    const updateMemoryInfo = () => {
      const memory = performance as unknown as {
        memory: {
          usedJSHeapSize: number;
          totalJSHeapSize: number;
          jsHeapSizeLimit: number;
        };
      };
      setMemoryInfo({
        usedJSHeapSize: Math.round(memory.memory.usedJSHeapSize / 1024 / 1024),
        totalJSHeapSize: Math.round(memory.memory.totalJSHeapSize / 1024 / 1024),
        jsHeapSizeLimit: Math.round(memory.memory.jsHeapSizeLimit / 1024 / 1024)
      });
    };
    
    updateMemoryInfo();
    const interval = setInterval(updateMemoryInfo, 5000); // Update every 5 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  return memoryInfo;
}

// Adaptive quality based on device capabilities
export function useAdaptiveQuality() {
  const { isMobile, dprMax, prefersReducedMotion } = useDeviceCapabilities();
  const { fps, memoryUsage } = usePerformanceMonitor();
  
  const getQualityLevel = useCallback(() => {
    // Start with base quality
    let quality = 1.0;
    
    // Reduce quality on mobile
    if (isMobile) {
      quality *= 0.6;
    }
    
    // Reduce quality if FPS is low
    if (fps < 30 && fps > 0) {
      quality *= 0.7;
    } else if (fps < 45 && fps > 0) {
      quality *= 0.85;
    }
    
    // Reduce quality if memory usage is high
    if (memoryUsage > 100) { // MB
      quality *= 0.8;
    }
    
    // Respect reduced motion preference
    if (prefersReducedMotion) {
      quality *= 0.5;
    }
    
    // Clamp quality between 0.1 and 1.0
    return Math.max(0.1, Math.min(1.0, quality));
  }, [isMobile, fps, memoryUsage, prefersReducedMotion]);
  
  const quality = getQualityLevel();
  
  // Adjust particle count based on quality
  const particleCount = Math.floor(400 * quality);
  const mobileParticleCount = Math.floor(200 * quality);
  
  return {
    quality,
    particleCount: isMobile ? mobileParticleCount : particleCount,
    shouldReduceAnimations: fps < 20 || memoryUsage > 150,
    targetFPS: Math.max(30, Math.floor(60 * quality))
  };
}