'use client';

import { useContext } from 'react';
import { usePerformance as usePerformanceContext } from '@/components/PerformanceProvider';

export { usePerformanceContext as usePerformance };

// Standalone hook for use outside of PerformanceProvider
export function useReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;

  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  return mediaQuery.matches;
}
