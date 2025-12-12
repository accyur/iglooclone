import React from 'react';
import Link from 'next/link';

interface CTAButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
}

/**
 * CTAButton - Call-to-action button with glassmorphism styling
 * Supports multiple variants and sizes for different use cases
 */
export default function CTAButton({
  children,
  href,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false
}: CTAButtonProps) {
  const baseClasses = `
    inline-flex items-center justify-center
    font-semibold transition-all duration-300
    focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
    relative overflow-hidden group
  `;

  const variantClasses = {
    primary: `
      bg-gradient-to-r from-teal-600 to-teal-500 
      text-white shadow-lg hover:shadow-xl
      hover:from-teal-700 hover:to-teal-600
      border border-teal-400 hover:border-teal-500
    `,
    secondary: `
      glass backdrop-blur-md
      text-slate-700 dark:text-slate-300
      hover:bg-white/20 dark:hover:bg-black/20
      border border-white/30 hover:border-white/50
    `,
    ghost: `
      text-teal-600 hover:text-teal-700
      hover:bg-teal-50 dark:hover:bg-teal-900/20
      border border-transparent hover:border-teal-200
    `
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm rounded-lg',
    md: 'px-6 py-3 text-base rounded-xl',
    lg: 'px-8 py-4 text-lg rounded-xl'
  };

  const classes = `
    ${baseClasses}
    ${variantClasses[variant]}
    ${sizeClasses[size]}
    ${className}
  `;

  const shimmerClasses = `
    absolute inset-0 -translate-x-full group-hover:translate-x-full
    transition-transform duration-1000 ease-out
    bg-gradient-to-r from-transparent via-white/20 to-transparent
    skew-x-12
  `;

  const buttonContent = (
    <>
      <span className="relative z-10 flex items-center gap-2">
        {children}
      </span>
      <div className={shimmerClasses} />
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes} onClick={onClick}>
        {buttonContent}
      </Link>
    );
  }

  return (
    <button 
      className={classes} 
      onClick={onClick}
      disabled={disabled}
    >
      {buttonContent}
    </button>
  );
}