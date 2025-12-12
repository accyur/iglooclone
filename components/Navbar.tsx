'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface NavbarProps {
  className?: string;
}

interface NavLink {
  href: string;
  label: string;
}

const navLinks: NavLink[] = [
  { href: '#hero', label: 'Home' },
  { href: '#features', label: 'Features' },
  { href: '#resources', label: 'Resources' },
  { href: '#footer', label: 'Contact' }
];

/**
 * Navbar - Glassmorphism navigation bar with smooth-scroll links
 * Implements particle placeholder hooks and section navigation
 */
export default function Navbar({ className = '' }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Handle scroll effect for navbar styling
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth scroll to section
  const handleSmoothScroll = (href: string) => {
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <nav
      className={`
        fixed top-0 left-0 right-0 z-50
        transition-all duration-300 ease-in-out
        ${isScrolled ? 'glass-nav shadow-lg' : 'bg-transparent'}
        ${className}
      `}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link 
            href="/" 
            className="flex items-center space-x-2 group"
            onClick={(e) => {
              e.preventDefault();
              handleSmoothScroll('#hero');
            }}
          >
            <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center transform group-hover:scale-110 transition-transform duration-200">
              <span className="text-white font-bold text-sm">IG</span>
            </div>
            <span className="font-bold text-xl text-slate-800 dark:text-slate-200">
              Igloo
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => handleSmoothScroll(link.href)}
                className="
                  text-slate-600 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400
                  font-medium transition-colors duration-200
                  relative group
                "
              >
                {link.label}
                <span className="
                  absolute -bottom-1 left-0 w-0 h-0.5 bg-teal-600 dark:bg-teal-400
                  group-hover:w-full transition-all duration-300
                " />
              </button>
            ))}
          </div>

          {/* CTA Button */}
          <div className="hidden md:block">
            <button
              onClick={() => handleSmoothScroll('#hero')}
              className="
                px-4 py-2 text-sm font-semibold text-teal-600
                hover:text-teal-700 hover:bg-teal-50 dark:hover:bg-teal-900/20
                rounded-lg transition-all duration-200 border border-transparent
                hover:border-teal-200 dark:hover:border-teal-800
              "
            >
              Get Started
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg text-slate-600 hover:text-teal-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-teal-400 dark:hover:bg-slate-800 transition-colors duration-200"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <div className="w-6 h-6 flex flex-col justify-around">
              <span className={`block h-0.5 w-6 bg-current transform transition duration-300 ${isMobileMenuOpen ? 'rotate-45 translate-y-2.5' : ''}`} />
              <span className={`block h-0.5 w-6 bg-current transition duration-300 ${isMobileMenuOpen ? 'opacity-0' : ''}`} />
              <span className={`block h-0.5 w-6 bg-current transform transition duration-300 ${isMobileMenuOpen ? '-rotate-45 -translate-y-2.5' : ''}`} />
            </div>
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 right-0 glass-nav border-t border-white/20 dark:border-white/10">
            <div className="px-4 py-6 space-y-4">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => handleSmoothScroll(link.href)}
                  className="
                    block w-full text-left px-4 py-3 text-slate-600 hover:text-teal-600 
                    dark:text-slate-400 dark:hover:text-teal-400 font-medium
                    hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all duration-200
                  "
                >
                  {link.label}
                </button>
              ))}
              <div className="pt-4 border-t border-white/20 dark:border-white/10">
                <button
                  onClick={() => handleSmoothScroll('#hero')}
                  className="
                    w-full px-4 py-3 text-center text-teal-600 hover:text-teal-700
                    hover:bg-teal-50 dark:hover:bg-teal-900/20 font-semibold
                    rounded-lg transition-all duration-200 border border-transparent
                    hover:border-teal-200 dark:hover:border-teal-800
                  "
                >
                  Get Started
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Particle placeholder effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-4 left-1/4 w-2 h-2 bg-teal-400/20 rounded-full animate-pulse" />
        <div className="absolute top-8 right-1/3 w-1 h-1 bg-teal-300/30 rounded-full animate-pulse delay-1000" />
        <div className="absolute top-12 left-3/4 w-1.5 h-1.5 bg-teal-500/20 rounded-full animate-pulse delay-2000" />
      </div>
    </nav>
  );
}