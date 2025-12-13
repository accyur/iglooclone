'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { IceGrowth } from './IceGrowth';
import { ParticleSwirl } from './ParticleSwirl';
import { GlitchText } from './GlitchText';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

interface IcePreloaderProps {
  onComplete: () => void;
}

export const IcePreloader: React.FC<IcePreloaderProps> = ({ onComplete }) => {
  const [loading, setLoading] = useState(true);
  const { progress } = useProgress();
  const [animationStage, setAnimationStage] = useState(0); // 0: init, 1: growth, 2: text, 3: finish
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  
  // Refs for animation values
  const animRefs = useRef({
    growth: 0,
    swirlIntensity: 0,
    scanlineIntensity: 0.1,
  });
  
  const [r3fState, setR3fState] = useState({
    growth: 0,
    swirlIntensity: 0,
  });

  const [scanlineOpacity, setScanlineOpacity] = useState(0.1);

  useEffect(() => {
    // Check for reduced motion
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      // Skip heavy animation
      const timer = setTimeout(() => {
        setLoading(false);
        onComplete();
      }, 1000);
      return () => clearTimeout(timer);
    }

    // Wait for R3F to be ready
    if (progress === 100 && !timelineRef.current) {
      // Start the sequence
      const tl = gsap.timeline({
        onComplete: () => {
          setLoading(false);
          onComplete();
        }
      });
      
      timelineRef.current = tl;

      // Stage 1: Crystal Nucleation & Growth
      tl.to(animRefs.current, {
        growth: 1,
        duration: 2.5,
        ease: 'power2.inOut',
        onUpdate: () => {
          setR3fState(prev => ({ ...prev, growth: animRefs.current.growth }));
        }
      });

      // Stage 2: Trigger Text (around 50% of growth)
      tl.call(() => setAnimationStage(2), [], 1.2);

      // Stage 3: Particle Swirl Increase
      tl.to(animRefs.current, {
        swirlIntensity: 1,
        duration: 1.5,
        ease: 'power1.in',
        onUpdate: () => {
          setR3fState(prev => ({ ...prev, swirlIntensity: animRefs.current.swirlIntensity }));
        }
      }, '-=1.0');

      // Stage 4: Pulse Scanline
      tl.to(animRefs.current, {
        scanlineIntensity: 0.8,
        duration: 0.2,
        yoyo: true,
        repeat: 3,
        onUpdate: () => {
            setScanlineOpacity(animRefs.current.scanlineIntensity);
        }
      }, '-=0.5');
      
      // Wait a beat then finish
      tl.to({}, { duration: 0.5 });
    }
  }, [progress, onComplete]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          className="fixed inset-0 z-50 bg-black text-white overflow-hidden preloader-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)', transition: { duration: 0.8, ease: "easeInOut" } }}
        >
          {/* R3F Canvas */}
          <div className="absolute inset-0 z-0">
            <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} />
              <IceGrowth progress={r3fState.growth} />
              <ParticleSwirl intensity={r3fState.swirlIntensity} />
            </Canvas>
          </div>

          {/* HTML Overlay */}
          <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
            <GlitchText 
              text="SYSTEM INITIALIZED" 
              trigger={animationStage >= 2} 
            />
          </div>
          
          {/* Scanline Effect */}
          <motion.div 
            className="absolute inset-0 z-20 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))]" 
            style={{ 
                backgroundSize: "100% 2px, 3px 100%",
                opacity: scanlineOpacity 
            }} 
          />
          
        </motion.div>
      )}
    </AnimatePresence>
  );
};
