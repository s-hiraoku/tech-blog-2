'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type GpuTier = 'low' | 'mid' | 'high';

interface PerformanceContextValue {
  isLowEnd: boolean;
  prefersReducedMotion: boolean;
  gpuTier: GpuTier;
  setQuality: (quality: GpuTier) => void;
}

const PerformanceContext = createContext<PerformanceContextValue | null>(null);

export function PerformanceProvider({ children }: { children: ReactNode }) {
  const [isLowEnd, setIsLowEnd] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [gpuTier, setGpuTier] = useState<GpuTier>('high');

  useEffect(() => {
    // Check prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);

    // Check device memory
    if ('deviceMemory' in navigator) {
      const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      if (memory && memory < 4) {
        setIsLowEnd(true);
        setGpuTier('low');
      } else if (memory && memory < 8) {
        setGpuTier('mid');
      }
    }

    // Check hardware concurrency
    if (navigator.hardwareConcurrency < 4) {
      setIsLowEnd(true);
    }

    // Check if mobile device
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
    if (isMobile) {
      setGpuTier((prev) => (prev === 'high' ? 'mid' : prev));
    }

    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return (
    <PerformanceContext.Provider
      value={{
        isLowEnd,
        prefersReducedMotion,
        gpuTier,
        setQuality: setGpuTier,
      }}
    >
      {children}
    </PerformanceContext.Provider>
  );
}

export function usePerformance() {
  const context = useContext(PerformanceContext);
  if (!context) {
    throw new Error('usePerformance must be used within PerformanceProvider');
  }
  return context;
}
