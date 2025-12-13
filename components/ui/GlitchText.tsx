"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

type GlitchTextProps = {
  children: string;
  className?: string;
  color?: string;
  // glitchIntensity?: number; // Reserved for future use
  fontSize?: string;
  fontWeight?: string;
  onHover?: (isHovered: boolean) => void;
  // scrambleOnHover?: boolean; // Reserved for future use
};

export default function GlitchText({
  children,
  className = "",
  color = "#ffffff",
  // glitchIntensity = 0.035, // Reserved for future use
  fontSize = "text-6xl",
  fontWeight = "bold",
  onHover,
  // scrambleOnHover = true, // Reserved for future use
}: GlitchTextProps) {
  const [isHovered, setIsHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className={`relative inline-block ${className}`}>
      <motion.span
        className="relative z-10"
        style={{ color, fontSize, fontWeight }}
        initial={{ x: 0, y: 0 }}
        animate={!shouldReduceMotion && isHovered ? {
          x: [0, -2, 2, -1, 1, 0],
          y: [0, 1, -1, 2, -2, 0],
        } : { x: 0, y: 0 }}
        transition={{
          duration: 0.3,
          times: [0, 0.2, 0.4, 0.6, 0.8, 1],
          ease: "easeInOut",
        }}
        onHoverStart={() => {
          setIsHovered(true);
          onHover?.(true);
        }}
        onHoverEnd={() => {
          setIsHovered(false);
          onHover?.(false);
        }}
      >
        {children}
      </motion.span>
      
      {/* Chromatic aberration layers */}
      {isHovered && !shouldReduceMotion && (
        <>
          <motion.span
            className="absolute top-0 left-0 text-pink-500 opacity-70 pointer-events-none select-none"
            style={{ fontSize, fontWeight }}
            animate={{
              x: [0, -1, 1, -1, 1, 0],
            }}
            transition={{
              duration: 0.2,
              repeat: Infinity,
              repeatType: "reverse",
            }}
          >
            {children}
          </motion.span>
          <motion.span
            className="absolute top-0 left-0 text-cyan-400 opacity-70 pointer-events-none select-none"
            style={{ fontSize, fontWeight }}
            animate={{
              x: [0, 1, -1, 1, -1, 0],
            }}
            transition={{
              duration: 0.2,
              repeat: Infinity,
              repeatType: "reverse",
              delay: 0.05,
            }}
          >
            {children}
          </motion.span>
        </>
      )}
      
      {/* Glow effect */}
      {isHovered && !shouldReduceMotion && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            textShadow: [
              "2px 0 #ff0080",
              "-2px 0 #00ff80",
              "0 0 10px rgba(255, 255, 255, 0.5)",
            ].join(", "),
          }}
          animate={{
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 0.5,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        >
          <span style={{ color, fontSize, fontWeight, visibility: "hidden" }}>
            {children}
          </span>
        </motion.div>
      )}
    </div>
  );
}