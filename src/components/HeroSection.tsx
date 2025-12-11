'use client';

import dynamic from 'next/dynamic';
import { motion, type Variants } from 'framer-motion';
import { usePerformance } from '@/components/PerformanceProvider';

const HeroScene = dynamic(
  () => import('@/components/3d/HeroScene').then((mod) => mod.HeroScene),
  {
    ssr: false,
    loading: () => <HeroFallback />,
  }
);

function HeroFallback() {
  return (
    <div
      className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary)]/20 via-[var(--color-accent)]/10 to-transparent"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--color-primary)_0%,transparent_50%)] opacity-20" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,var(--color-accent)_0%,transparent_50%)] opacity-20" />
    </div>
  );
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

export function HeroSection() {
  const { isLowEnd, prefersReducedMotion } = usePerformance();
  const shouldShow3D = !isLowEnd && !prefersReducedMotion;

  return (
    <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden">
      {/* 3D Background or Fallback */}
      {shouldShow3D ? <HeroScene /> : <HeroFallback />}

      {/* Content */}
      <motion.div
        className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h1
          className="text-4xl sm:text-5xl md:text-6xl font-bold text-[var(--color-foreground)] mb-6"
          variants={itemVariants}
        >
          <span className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] bg-clip-text text-transparent">
            Tech Blog
          </span>
        </motion.h1>

        <motion.p
          className="text-lg sm:text-xl text-[var(--color-muted-foreground)] max-w-2xl mx-auto mb-8"
          variants={itemVariants}
        >
          Web開発、プログラミング、テクノロジーに関する最新の技術記事をお届けします
        </motion.p>

        <motion.div
          className="flex flex-wrap items-center justify-center gap-4"
          variants={itemVariants}
        >
          <a
            href="#articles"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--color-primary)] text-[var(--color-primary-foreground)] font-medium hover:opacity-90 transition-opacity"
          >
            記事を読む
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.5 }}
      >
        <motion.div
          className="w-6 h-10 rounded-full border-2 border-[var(--color-muted-foreground)]/50 flex items-start justify-center p-1"
          animate={{ y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
        >
          <motion.div className="w-1.5 h-1.5 rounded-full bg-[var(--color-muted-foreground)]" />
        </motion.div>
      </motion.div>
    </section>
  );
}
