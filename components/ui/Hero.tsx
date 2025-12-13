"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import GlitchText from "./GlitchText";
import CTAButtons from "./CTAButtons";
import { Award, Star, Trophy } from "lucide-react";

type ParallaxLayer = {
  speed: number;
  children: React.ReactNode;
  className?: string;
};

function ParallaxLayer({ speed, children, className = "" }: ParallaxLayer) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", `${speed * 100}%`]);

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

function CrystalRender() {
  return (
    <div className="relative w-32 h-32 mx-auto">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-400/30 to-purple-600/30 backdrop-blur-sm rounded-lg transform rotate-12 skew-x-12" />
      <div className="absolute inset-2 bg-gradient-to-br from-cyan-400/20 to-pink-600/20 backdrop-blur-sm rounded transform -rotate-6" />
      <div className="absolute inset-4 bg-gradient-to-br from-indigo-400/40 to-purple-500/40 backdrop-blur-sm rounded transform rotate-45" />
    </div>
  );
}

function AwardBadge({ 
  icon: Icon, 
  title, 
  subtitle, 
  delay = 0 
}: { 
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  delay?: number;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.6, ease: "easeOut" }}
      className="flex items-center space-x-3 bg-white/10 dark:bg-black/20 backdrop-blur-md rounded-xl p-4 border border-white/20 hover:border-white/30 transition-colors duration-300"
      whileHover={!shouldReduceMotion ? { scale: 1.05, y: -5 } : undefined}
    >
      <div className="flex-shrink-0">
        <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
          {title}
        </p>
        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
          {subtitle}
        </p>
      </div>
    </motion.div>
  );
}

function NebulaBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Primary Nebula */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-radial from-purple-600/20 via-blue-600/10 to-transparent rounded-full blur-3xl animate-pulse" />
      <div className="absolute top-3/4 right-1/4 w-80 h-80 bg-gradient-radial from-cyan-400/20 via-purple-600/10 to-transparent rounded-full blur-3xl animate-pulse delay-1000" />
      
      {/* Secondary Nebula Layers */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-indigo-600/10 via-purple-600/5 to-transparent rounded-full blur-3xl" />
      
      {/* Floating Particles */}
      <div className="absolute top-1/4 right-1/3 w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0s", animationDuration: "3s" }} />
      <div className="absolute top-1/3 left-1/4 w-1 h-1 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "1s", animationDuration: "4s" }} />
      <div className="absolute bottom-1/4 right-1/4 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "2s", animationDuration: "5s" }} />
    </div>
  );
}

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);
  const shouldReduceMotion = useReducedMotion();

  // Reduce motion values for accessibility
  const reducedY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const reducedOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.3]);
  const reducedScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background Nebula */}
      <NebulaBackground />

      {/* Parallax Background Layer */}
      <ParallaxLayer speed={-0.2} className="absolute inset-0">
        <div className="absolute top-20 left-10 w-64 h-64 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-32 right-16 w-80 h-80 bg-gradient-to-br from-cyan-400/20 to-pink-600/20 rounded-full blur-3xl" />
      </ParallaxLayer>

      {/* Crystal Renders Layer */}
      <ParallaxLayer speed={-0.1} className="absolute top-20 right-20">
        <CrystalRender />
      </ParallaxLayer>
      <ParallaxLayer speed={-0.15} className="absolute bottom-32 left-16">
        <CrystalRender />
      </ParallaxLayer>

      {/* Main Content */}
      <motion.div
        style={shouldReduceMotion ? { y: reducedY, opacity: reducedOpacity, scale: reducedScale } : { y, opacity, scale }}
        className="relative z-10 max-w-4xl mx-auto px-6 text-center"
      >
        {/* Hero Headline with Glitch Effect */}
        <div className="mb-8">
          <motion.h1
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight"
          >
            <GlitchText
              color="#ffffff"
              glitchIntensity={0.025}
              className="bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent"
              onHover={(hovered) => {
                // Could trigger additional effects here
                console.log("Glitch text hover:", hovered);
              }}
            >
              Crafting Digital
            </GlitchText>
            <br />
            <GlitchText
              color="#ffffff"
              glitchIntensity={0.035}
              className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent"
              scrambleOnHover={true}
            >
              Experiences
            </GlitchText>
          </motion.h1>
        </div>

        {/* Hero Subcopy */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed"
        >
          Full-stack developer passionate about creating immersive web experiences 
          with cutting-edge technologies, from React Three Fiber to WebGL shaders.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mb-16"
        >
          <CTAButtons
            primaryLabel="View My Work"
            secondaryLabel="Download Resume"
            primaryHref="#projects"
            secondaryHref="/resume.pdf"
            showIcons={true}
          />
        </motion.div>

        {/* Hero Side Metadata */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto"
        >
          <AwardBadge
            icon={Trophy}
            title="5+ Years"
            subtitle="Experience"
            delay={0.1}
          />
          <AwardBadge
            icon={Star}
            title="50+ Projects"
            subtitle="Delivered"
            delay={0.2}
          />
          <AwardBadge
            icon={Award}
            title="Industry"
            subtitle="Recognition"
            delay={0.3}
          />
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <motion.div
          animate={!shouldReduceMotion ? { y: [0, 10, 0] } : {}}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center"
        >
          <motion.div
            animate={!shouldReduceMotion ? { y: [0, 12, 0] } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="w-1 h-3 bg-white/60 rounded-full mt-2"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}