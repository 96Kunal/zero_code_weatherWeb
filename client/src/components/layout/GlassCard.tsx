import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  glow?: 'none' | 'primary' | 'sun' | 'rain' | 'subtle';
  hoverEffect?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  glow = 'subtle',
  hoverEffect = true,
  ...props
}) => {
  const glowClasses = {
    none: '',
    subtle: 'hover:border-white/20 hover:shadow-lg',
    primary: 'shadow-glow-primary border-indigo-500/30',
    sun: 'shadow-glow-sun border-amber-500/30',
    rain: 'shadow-glow-rain border-cyan-500/30',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      whileHover={hoverEffect ? { y: -2, transition: { duration: 0.2 } } : undefined}
      className={twMerge(
        clsx(
          'relative overflow-hidden rounded-2xl md:rounded-3xl',
          'bg-slate-900/60 dark:bg-slate-900/60 backdrop-blur-xl',
          'border border-white/10 dark:border-white/10 shadow-glass',
          'p-5 sm:p-6 transition-all duration-300',
          glowClasses[glow],
          className
        )
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};
