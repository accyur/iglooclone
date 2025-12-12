import React from 'react';

interface SectionProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
  background?: 'default' | 'glass' | 'solid';
  padding?: 'sm' | 'md' | 'lg' | 'xl' | 'none';
}

/**
 * Section - Layout primitive for page sections with consistent spacing and styling
 * Supports different background styles and padding options
 */
export default function Section({
  children,
  id,
  className = '',
  background = 'default',
  padding = 'lg'
}: SectionProps) {
  const backgroundClasses = {
    default: 'bg-transparent',
    glass: 'glass backdrop-blur-md',
    solid: 'bg-white/50 dark:bg-slate-900/50'
  };

  const paddingClasses = {
    none: '',
    sm: 'py-8 px-4',
    md: 'py-12 px-6',
    lg: 'py-16 px-8',
    xl: 'py-24 px-12'
  };

  return (
    <section
      id={id}
      className={`
        w-full relative
        ${backgroundClasses[background]}
        ${paddingClasses[padding]}
        ${className}
      `}
    >
      <div className="max-w-7xl mx-auto">
        {children}
      </div>
    </section>
  );
}