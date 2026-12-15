import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export interface ParallaxFrameProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Амплитуда вертикального параллакса в пикселях (от -offset до +offset) */
  offset?: number;
  /** Небольшое увеличение внутреннего слоя, чтобы края кадра не обнажались при сдвиге */
  scale?: number;
}

/**
 * Рамка с мягким вертикальным параллаксом внутреннего изображения при прокрутке.
 * Уважает prefers-reduced-motion: reduce.
 */
export function ParallaxFrame({
  children,
  className = '',
  innerClassName = '',
  offset = 36,
  scale = 1.12,
}: ParallaxFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`.trim()}
    >
      <motion.div
        className={`h-full w-full ${innerClassName}`.trim()}
        style={{
          y: prefersReducedMotion ? 0 : y,
          scale: prefersReducedMotion ? 1 : scale,
          willChange: prefersReducedMotion ? 'auto' : 'transform',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
