import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Award, MessageCircle, Sparkles, TrendingUp, type LucideIcon } from 'lucide-react';
import { clubData } from '../data/clubData';
import { ResponsiveImage } from './ResponsiveImage';
import { MaskReveal } from './motion/MaskReveal';
import { ParallaxFrame } from './motion/ParallaxFrame';

const PILLAR_ICONS: Record<string, LucideIcon> = {
  'pillar-chat': MessageCircle,
  'pillar-feedback': Sparkles,
  'pillar-challenges': Award,
  'pillar-growth': TrendingUp,
};

export function CommunitySection() {
  const { community } = clubData;
  const [imgTopLeft, imgTopRight, imgBottomLeft, imgBottomRight] =
    community.collageImages;
  const collageRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: collageRef,
    offset: ['start end', 'end start'],
  });

  const leftColumnY = useTransform(
    scrollYProgress,
    [0, 1],
    isDesktop ? [-34, 40] : [-10, 12],
  );
  const rightColumnY = useTransform(
    scrollYProgress,
    [0, 1],
    isDesktop ? [48, -44] : [14, -12],
  );

  return (
    <section
      id="community"
      className="border-t border-[var(--border)] bg-[var(--bg-linen)] py-12 sm:py-18 lg:py-26"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Левая колонка: заголовок и 4 опоры комьюнити */}
          <div className="min-w-0 lg:col-span-6">
            <div className="text-center lg:text-left">
              <MaskReveal>
                <h2 className="font-display text-[clamp(1.55rem,4.6vw,2.45rem)] leading-[1.06] font-bold tracking-[-0.015em] text-[var(--ink)] lg:text-[clamp(1.95rem,3vw,2.75rem)]">
                  {community.title}
                </h2>
              </MaskReveal>
              <p className="mx-auto mt-3.5 max-w-xl font-body text-sm leading-relaxed font-medium text-[var(--ink-muted)] sm:text-base lg:mx-0">
                {community.subtitle}
              </p>
            </div>

            <div className="mt-7 border-b border-[var(--border)] sm:mt-8">
              {community.pillars.map((pillar) => {
                const IconComponent = PILLAR_ICONS[pillar.id] ?? Sparkles;
                return (
                  <article
                    key={pillar.id}
                    className="border-t border-[var(--border)] py-4 sm:py-5"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-[1.5rem] shrink-0 items-center text-[var(--accent)] sm:h-[1.875rem]">
                        <IconComponent size={18} strokeWidth={1.65} aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-xl leading-tight font-bold text-[var(--ink)] sm:text-[22px]">
                          {pillar.title}
                        </h3>
                        <p className="mt-1 font-body text-sm leading-relaxed font-medium text-[var(--ink-muted)]">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Правая колонка: асимметричный фотоколлаж с разнонаправленным 2.5D-движением колонок */}
          <div ref={collageRef} className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-4 sm:gap-5">
              {/* Левый столбец коллажа */}
              <motion.div
                style={{
                  y: prefersReducedMotion ? 0 : leftColumnY,
                  willChange: prefersReducedMotion ? 'auto' : 'transform',
                }}
                className="col-span-6 flex flex-col gap-4 sm:gap-5"
              >
                {imgTopLeft && (
                  <ParallaxFrame
                    travelPercent={6}
                    zoomFrom={1.12}
                    zoomTo={1.09}
                    className="aspect-[3/4] w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-[0_10px_28px_rgba(117,8,32,0.08)]"
                  >
                    <ResponsiveImage
                      src={imgTopLeft.src}
                      alt={imgTopLeft.alt}
                      sizes="(max-width: 1023px) 44vw, 22vw"
                      className="h-full w-full object-cover object-top"
                    />
                  </ParallaxFrame>
                )}

                {imgBottomLeft && (
                  <ParallaxFrame
                    travelPercent={6}
                    reverse
                    zoomFrom={1.12}
                    zoomTo={1.09}
                    className="aspect-[4/3] w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-[0_10px_28px_rgba(117,8,32,0.08)]"
                  >
                    <ResponsiveImage
                      src={imgBottomLeft.src}
                      alt={imgBottomLeft.alt}
                      sizes="(max-width: 1023px) 44vw, 22vw"
                      className="h-full w-full object-cover object-top"
                    />
                  </ParallaxFrame>
                )}
              </motion.div>

              {/* Правый столбец коллажа со смещением по вертикали */}
              <motion.div
                style={{
                  y: prefersReducedMotion ? 0 : rightColumnY,
                  willChange: prefersReducedMotion ? 'auto' : 'transform',
                }}
                className="col-span-6 mt-8 flex flex-col gap-4 sm:mt-12 sm:gap-5"
              >
                {imgTopRight && (
                  <ParallaxFrame
                    travelPercent={6}
                    reverse
                    zoomFrom={1.12}
                    zoomTo={1.09}
                    className="aspect-[4/3] w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-[0_10px_28px_rgba(117,8,32,0.08)]"
                  >
                    <ResponsiveImage
                      src={imgTopRight.src}
                      alt={imgTopRight.alt}
                      sizes="(max-width: 1023px) 44vw, 22vw"
                      className="h-full w-full object-cover object-top"
                    />
                  </ParallaxFrame>
                )}

                {imgBottomRight && (
                  <ParallaxFrame
                    travelPercent={6}
                    zoomFrom={1.12}
                    zoomTo={1.09}
                    className="aspect-[3/4] w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-[0_10px_28px_rgba(117,8,32,0.08)]"
                  >
                    <ResponsiveImage
                      src={imgBottomRight.src}
                      alt={imgBottomRight.alt}
                      sizes="(max-width: 1023px) 44vw, 22vw"
                      className="h-full w-full object-cover object-top"
                    />
                  </ParallaxFrame>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
