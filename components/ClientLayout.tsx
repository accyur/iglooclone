'use client';

import React from 'react';
import { PreloaderProvider } from './PreloaderContext';
import { PreloaderWrapper } from './PreloaderWrapper';

export const ClientLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <PreloaderProvider>
      <PreloaderWrapper>
        {children}
      </PreloaderWrapper>
    </PreloaderProvider>
  );
};
