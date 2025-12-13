"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink, Github, Play, Download } from "lucide-react";

type CTAButtonProps = {
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  icon?: React.ComponentType<{ className?: string }>;
  href?: string;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  loading?: boolean;
  "data-analytics"?: string;
  rippleEffect?: boolean;
  audioHook?: boolean;
};

function RippleButton({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  href,
  onClick,
  className = "",
  disabled = false,
  loading = false,
  "data-analytics": analyticsData,
  rippleEffect = true,
  audioHook = false,
  ...props
}: CTAButtonProps) {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const createRipple = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!rippleEffect || shouldReduceMotion || disabled || loading) return;

    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    const newRipple = {
      id: Date.now(),
      x,
      y,
    };

    setRipples((prev) => [...prev, newRipple]);

    // Remove ripple after animation
    setTimeout(() => {
      setRipples((prev) => prev.filter((ripple) => ripple.id !== newRipple.id));
    }, 600);

    // Audio hook placeholder
    if (audioHook) {
      // Placeholder for audio hook integration
      console.log("Audio feedback for button click");
    }
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    createRipple(event);

    if (onClick) {
      onClick();
    }

    if (href) {
      window.open(href, "_blank", "noopener,noreferrer");
    }

    // Analytics tracking
    if (analyticsData) {
      console.log("Analytics event:", analyticsData);
    }
  };

  const baseClasses = `
    relative overflow-hidden rounded-xl font-semibold transition-all duration-300 
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent
    disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
    transform-gpu
  `;

  const variantClasses = {
    primary: `
      bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 
      text-white shadow-lg hover:shadow-xl hover:shadow-blue-500/25
      focus:ring-blue-500
    `,
    secondary: `
      bg-white/10 hover:bg-white/20 dark:bg-black/20 dark:hover:bg-black/30 
      text-gray-900 dark:text-white border border-white/20 hover:border-white/30
      backdrop-blur-sm
      focus:ring-gray-500
    `,
  };

  const sizeClasses = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  return (
    <motion.button
      ref={buttonRef}
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `}
      onClick={handleClick}
      disabled={disabled || loading}
      data-analytics={analyticsData}
      whileHover={{
        scale: shouldReduceMotion ? 1 : 1.02,
        y: shouldReduceMotion ? 0 : -2,
      }}
      whileTap={{
        scale: shouldReduceMotion ? 1 : 0.98,
        y: shouldReduceMotion ? 0 : 0,
      }}
      {...props}
    >
      {/* 3D Tilt Effect Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Content */}
      <span className="relative z-10 flex items-center justify-center space-x-2">
        {loading ? (
          <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            {Icon && <Icon className={iconSizes[size]} />}
            <span>{children}</span>
          </>
        )}
      </span>

      {/* Ripple Effect */}
      {ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          className="absolute rounded-full bg-white/30"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: "100px",
            height: "100px",
          }}
          initial={{ scale: 0, opacity: 0.5 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      ))}
    </motion.button>
  );
}

function TiltButton({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  href,
  onClick,
  className = "",
  disabled = false,
  loading = false,
  "data-analytics": analyticsData,
  audioHook = false,
  ...props
}: CTAButtonProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;

    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const mouseX = event.clientX - centerX;
    const mouseY = event.clientY - centerY;

    const rotateX = (mouseY / rect.height) * 20;
    const rotateY = (mouseX / rect.width) * -20;

    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    
    // Audio hook placeholder
    if (audioHook) {
      console.log("Audio feedback for button hover");
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  const baseClasses = `
    relative overflow-hidden rounded-xl font-semibold transition-all duration-300 
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent
    disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
    transform-gpu preserve-3d
  `;

  const variantClasses = {
    primary: `
      bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 
      hover:from-blue-700 hover:via-purple-700 hover:to-pink-700
      text-white shadow-xl hover:shadow-2xl hover:shadow-blue-500/30
      border border-white/20
      focus:ring-blue-500
    `,
    secondary: `
      bg-gradient-to-br from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800
      text-white border border-gray-600 hover:border-gray-500
      shadow-lg hover:shadow-xl
      focus:ring-gray-500
    `,
  };

  const sizeClasses = {
    sm: "px-4 py-2 text-sm min-h-[36px]",
    md: "px-6 py-3 text-base min-h-[44px]",
    lg: "px-8 py-4 text-lg min-h-[52px]",
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || loading) {
      event.preventDefault();
      return;
    }

    if (onClick) {
      onClick();
    }

    if (href) {
      window.open(href, "_blank", "noopener,noreferrer");
    }

    // Analytics tracking
    if (analyticsData) {
      console.log("Analytics event:", analyticsData);
    }
  };

  return (
    <motion.div
      ref={cardRef}
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
        group
      `}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-analytics={analyticsData}
      style={{
        transform: shouldReduceMotion
          ? undefined
          : `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(0)`,
        opacity: disabled || loading ? 0.5 : 1,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
      }}
      whileHover={{
        scale: shouldReduceMotion ? 1 : 1.02,
        y: shouldReduceMotion ? 0 : -4,
      }}
      whileTap={{
        scale: shouldReduceMotion ? 1 : 0.98,
      }}
      {...props}
    >
      {/* 3D Surface Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent" />

      {/* Content */}
      <div className="relative z-10 flex items-center justify-center space-x-2">
        {loading ? (
          <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            {Icon && <Icon className={iconSizes[size]} />}
            <span>{children}</span>
          </>
        )}
      </div>

      {/* Glowing border effect */}
      {isHovered && !shouldReduceMotion && (
        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-50 blur-sm" />
      )}
    </motion.div>
  );
}

export default function CTAButtons({
  primaryLabel = "View Projects",
  secondaryLabel = "Download CV",
  primaryHref = "#projects",
  secondaryHref = "/cv.pdf",
  showIcons = true,
  ...props
}: {
  primaryLabel?: string;
  secondaryLabel?: string;
  primaryHref?: string;
  secondaryHref?: string;
  showIcons?: boolean;
  className?: string;
} & Partial<CTAButtonProps>) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
      {/* Primary CTA */}
      <motion.div
        className="relative group"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        whileHover={!shouldReduceMotion ? {
          scale: 1.05,
          rotateX: 5,
          rotateY: 5,
        } : undefined}
      >
        <TiltButton
          variant="primary"
          icon={showIcons ? ExternalLink : undefined}
          href={primaryHref}
          data-analytics="hero_primary_cta_click"
          audioHook={true}
          {...props}
        >
          {primaryLabel}
        </TiltButton>
      </motion.div>

      {/* Secondary CTA */}
      <motion.div
        className="relative group"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        whileHover={!shouldReduceMotion ? {
          scale: 1.05,
          rotateX: -5,
          rotateY: -5,
        } : undefined}
      >
        <RippleButton
          variant="secondary"
          icon={showIcons ? Download : undefined}
          href={secondaryHref}
          data-analytics="hero_secondary_cta_click"
          audioHook={true}
          {...props}
        >
          {secondaryLabel}
        </RippleButton>
      </motion.div>
    </div>
  );
}