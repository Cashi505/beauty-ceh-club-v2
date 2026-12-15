import { useRef, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

export interface MaskRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  distance?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  amount?: number | 'some' | 'all';
}

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

function getInitialOffset(
  direction: NonNullable<MaskRevealProps['direction']>,
  distance: number,
): { x: number; y: number } {
  switch (direction) {
    case 'down':
      return { x: 0, y: -distance };
    case 'left':
      return { x: distance, y: 0 };
    case 'right':
      return { x: -distance, y: 0 };
    case 'up':
    default:
      return { x: 0, y: distance };
  }
}

/**
 * Editorial-появление контента из overflow-маски со сдвигом.
 * Использует useInView на внешнем статичном контейнере без clip-path.
 */
export function MaskReveal({
  children,
  className,
  delay = 0,
  duration = 0.78,
  distance = 28,
  direction = 'up',
  amount = 'some',
}: MaskRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(ref, { once: true, amount });

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const initialOffset = getInitialOffset(direction, distance);
  const initialState = { ...initialOffset, opacity: 0 };
  const visibleState = { x: 0, y: 0, opacity: 1 };

  return (
    <div
      ref={ref}
      className={['overflow-hidden', className].filter(Boolean).join(' ')}
    >
      <motion.div
        initial={initialState}
        animate={isInView ? visibleState : initialState}
        transition={{
          duration,
          delay,
          ease: EDITORIAL_EASE,
        }}
        className="py-1 -my-1"
        style={{ willChange: 'transform, opacity' }}
      >
        {children}
      </motion.div>
    </div>
  );
}
