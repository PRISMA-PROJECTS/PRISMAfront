import { ReactNode, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
  x?: number;
}

export function Reveal({
  children,
  delay = 0,
  className = '',
  y = 24,
  x = 0,
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px)').matches
      : false
  );

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const resolvedY = isMobile ? Math.min(y, 10) : y;
  const resolvedX = isMobile ? 0 : x;
  const resolvedDelay = isMobile ? Math.min(delay, 0.06) : delay;
  const resolvedDuration = isMobile ? 0.28 : 0.48;

  return (
    <motion.div
      initial={{ opacity: 0, y: resolvedY, x: resolvedX }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={
        isMobile ? { once: true, amount: 'some' } : { once: true, margin: '-24px' }
      }
      transition={{
        duration: resolvedDuration,
        delay: resolvedDelay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
