'use client';

import React, { useEffect } from 'react';
import { usePreloader } from './PreloaderContext';
import { IcePreloader } from './preloader/IcePreloader';

export const PreloaderWrapper = ({ children }: { children: React.ReactNode }) => {
  const { isLoaded, setLoaded } = usePreloader();

  useEffect(() => {
    // Lock scroll when not loaded
    if (!isLoaded) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isLoaded]);

  return (
    <>
      <IcePreloader onComplete={() => setLoaded(true)} />
      <div 
        className={`transition-opacity duration-1000 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
      >
        {children}
      </div>
    </>
  );
};
