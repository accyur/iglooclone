import React from 'react';
import { Inter } from 'next/font/google';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

interface AppShellProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * AppShell - Main layout wrapper for the Igloo Enterprise application
 * Provides consistent layout structure with glassmorphism design system
 */
export default function AppShell({ children, className = '' }: AppShellProps) {
  return (
    <div className={`${inter.variable} font-sans ${className}`}>
      {/* Noise overlay for subtle texture */}
      <div className="noise-overlay" />
      
      {/* CRT scanline overlay */}
      <div className="crt-overlay" />
      
      {/* Main content area */}
      <div className="relative min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        {children}
      </div>
    </div>
  );
}