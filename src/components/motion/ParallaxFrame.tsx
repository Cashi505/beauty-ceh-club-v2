import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export interface ParallaxFrameProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Процент сдвига от высоты рамки (-travelPercent% .. +travelPercent%), безопасен на любом экране */
  travelPercent?: number;
  /** Инвертирует направление сдвига для разнонаправленной глубины колонок */
  reverse?: boolean;
  /** Небольшое увеличение внутреннего слоя, чтобы края кадра не обнажались при сдвиге */
  scale?: number;
  /** Начальный масштаб для плавного оптического зума при скролле */
  zoomFrom?: number;
  /** Конечный масштаб для плавного оптического зума при скролле */
  zoomTo?: number;
}

/**
 * Рамка с мягким вертикальным параллаксом внутреннего изображения при прокрутке.
 * Использует относительный процентный сдвиг с гарантированным запасом масштаба.
 * Уважает prefers-reduced-motion: reduce.
 */
export function ParallaxFrame({
  children,
  className = '',
  innerClassName = '',
  travelPercent = 6,
  reverse = false,
  scale = 1.1,
  zoomFrom,
  zoomTo,
}: ParallaxFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const safeTravel = Math.max(0, travelPercent);
  const minSafeScale = 1 + safeTravel / 100 + 0.03;
  const safeStaticScale = Math.max(scale, minSafeScale);
  const hasZoom = typeof zoomFrom === 'number' && typeof zoomTo === 'number';
  const safeZoomFrom = hasZoom ? Math.max(zoomFrom, minSafeScale) : safeStaticScale;
  const safeZoomTo = hasZoom ? Math.max(zoomTo, minSafeScale) : safeStaticScale;

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reverse
      ? [`-${safeTravel}%`, '0%']
      : ['0%', `-${safeTravel}%`],
  );
  const zoomScale = useTransform(
    scrollYProgress,
    [0, 1],
    [safeZoomFrom, safeZoomTo],
  );

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`.trim()}
    >
      <motion.div
        className={`h-full w-full origin-top ${innerClassName}`.trim()}
        style={{
          y: prefersReducedMotion ? 0 : y,
          scale: prefersReducedMotion ? 1 : hasZoom ? zoomScale : safeStaticScale,
          transformOrigin: '50% 0%',
          willChange: prefersReducedMotion ? 'auto' : 'transform',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
