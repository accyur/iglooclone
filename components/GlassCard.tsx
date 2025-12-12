import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg';
  rounded?: 'sm' | 'md' | 'lg' | 'xl';
}

/**
 * GlassCard - Glassmorphism card component for content display
 * Provides consistent glass styling with optional hover effects
 */
export default function GlassCard({
  children,
  className = '',
  hover = true,
  padding = 'lg',
  rounded = 'lg'
}: GlassCardProps) {
  const paddingClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  const roundedClasses = {
    sm: 'rounded-lg',
    md: 'rounded-xl',
    lg: 'rounded-2xl',
    xl: 'rounded-3xl'
  };

  return (
    <div
      className={`
        glass-card
        ${paddingClasses[padding]}
        ${roundedClasses[rounded]}
        ${hover ? 'transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-white/30' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}