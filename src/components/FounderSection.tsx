import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { clubData } from '../data/clubData';
import { trackEvent } from '../lib/analytics';
import { ResponsiveImage } from './ResponsiveImage';
import { MaskReveal } from './motion/MaskReveal';

export function FounderSection() {
  const { founder, telegram } = clubData;
  const visualRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [hasFinePointer, setHasFinePointer] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const pointerMedia = window.matchMedia('(pointer: fine)');
    const desktopMedia = window.matchMedia('(min-width: 1024px)');
    const update = () => {
      setHasFinePointer(pointerMedia.matches);
      setIsDesktop(desktopMedia.matches);
    };
    update();
    pointerMedia.addEventListener('change', update);
    desktopMedia.addEventListener('change', update);
    return () => {
      pointerMedia.removeEventListener('change', update);
      desktopMedia.removeEventListener('change', update);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: visualRef,
    offset: ['start end', 'end start'],
  });

  const backdropDriftY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const monogramDriftY = useTransform(scrollYProgress, [0, 1], ['7%', '-10%']);
  const subjectDriftY = useTransform(scrollYProgress, [0, 1], ['0%', '-6%']);
  const detailDriftY = useTransform(
    scrollYProgress,
    [0, 1],
    isDesktop ? [56, -56] : [14, -18],
  );

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPointerX = useSpring(pointerX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 120, damping: 24, mass: 0.6 });

  const frameRotateY = useTransform(smoothPointerX, [-1, 1], [-4, 4]);
  const frameRotateX = useTransform(smoothPointerY, [-1, 1], [3, -3]);
  const backdropPointerX = useTransform(smoothPointerX, [-1, 1], [-10, 10]);
  const backdropPointerY = useTransform(smoothPointerY, [-1, 1], [-8, 8]);
  const monogramPointerX = useTransform(smoothPointerX, [-1, 1], [16, -16]);
  const monogramPointerY = useTransform(smoothPointerY, [-1, 1], [10, -10]);
  const subjectPointerX = useTransform(smoothPointerX, [-1, 1], [-14, 14]);
  const subjectPointerY = useTransform(smoothPointerY, [-1, 1], [-8, 8]);
  const detailPointerX = useTransform(smoothPointerX, [-1, 1], [24, -24]);
  const detailPointerY = useTransform(smoothPointerY, [-1, 1], [16, -16]);

  const enablePointerParallax = hasFinePointer && !prefersReducedMotion;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!enablePointerParallax || !visualRef.current) return;
    const rect = visualRef.current.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handlePointerLeave = () => {
    if (!enablePointerParallax) return;
    pointerX.set(0);
    pointerY.set(0);
  };

  const secondaryImage = founder.teachingImage?.trim() || founder.detailImage;
  const secondaryAlt = founder.teachingImage?.trim()
    ? founder.teachingImageAlt ?? founder.detailImageAlt
    : founder.detailImageAlt;

  return (
    <section
      id="founder"
      className="bg-porcelain-grain border-t border-[var(--border)] py-12 sm:py-18 lg:py-26"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-14">
          {/* Левая визуальная колонка: 3-слойная 2.5D-сцена с 3D-наклоном и кадр практики */}
          <div
            ref={visualRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="lg:col-span-6"
          >
            <div className="relative mx-auto max-w-[480px] pb-10 [perspective:1100px] sm:pb-14 lg:mx-0">
              <motion.div
                style={{
                  rotateY: enablePointerParallax ? frameRotateY : 0,
                  rotateX: enablePointerParallax ? frameRotateX : 0,
                  transformStyle: 'preserve-3d',
                  willChange: enablePointerParallax ? 'transform' : 'auto',
                }}
                className="relative aspect-[4/5] w-[85%] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-linen)] shadow-[0_18px_46px_rgba(117,8,32,0.1)] sm:w-[82%]"
              >
                {/* Слой 1 (z-scene): студийный фон */}
                <motion.div
                  className="pointer-events-none absolute inset-0 z-0"
                  style={{
                    y: prefersReducedMotion ? 0 : backdropDriftY,
                    x: enablePointerParallax ? backdropPointerX : 0,
                    scale: prefersReducedMotion ? 1 : 1.22,
                    willChange: prefersReducedMotion ? 'auto' : 'transform',
                  }}
                >
                  <motion.div
                    className="h-full w-full"
                    style={{
                      y: enablePointerParallax ? backdropPointerY : 0,
                    }}
                  >
                    <img
                      src="/images/parallax/founder-backdrop.png"
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="h-full w-full object-cover object-top select-none"
                    />
                  </motion.div>
                </motion.div>

                {/* Слой 2 (Z-Sandwiched): монограмма за силуэтом Анны */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-[10%] z-10 text-center select-none"
                  style={{
                    y: prefersReducedMotion ? 0 : monogramDriftY,
                    x: enablePointerParallax ? monogramPointerX : 0,
                    willChange: prefersReducedMotion ? 'auto' : 'transform',
                  }}
                >
                  <motion.div
                    style={{
                      y: enablePointerParallax ? monogramPointerY : 0,
                    }}
                  >
                    <p className="font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[0.9] font-light tracking-[0.12em] text-[#FAFAFA]/55 uppercase">
                      BEAUTY
                      <span className="block">ЦЕХ</span>
                    </p>
                  </motion.div>
                </motion.div>

                {/* Слой 3 (z-mid): вырезанный портрет Анны Воробей */}
                <motion.div
                  className="pointer-events-none absolute inset-0 z-20"
                  style={{
                    y: prefersReducedMotion ? 0 : subjectDriftY,
                    x: enablePointerParallax ? subjectPointerX : 0,
                    scale: prefersReducedMotion ? 1 : 1.11,
                    transformOrigin: '50% 15%',
                    willChange: prefersReducedMotion ? 'auto' : 'transform',
                  }}
                >
                  <motion.div
                    className="h-full w-full"
                    style={{
                      y: enablePointerParallax ? subjectPointerY : 0,
                    }}
                  >
                    <img
                      src="/images/parallax/founder-subject.png"
                      alt={founder.studioImageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover object-top select-none"
                    />
                  </motion.div>
                </motion.div>
              </motion.div>

              <motion.div
                style={{
                  y: prefersReducedMotion ? 0 : detailDriftY,
                  x: enablePointerParallax ? detailPointerX : 0,
                  willChange: prefersReducedMotion ? 'auto' : 'transform',
                }}
                className="pointer-events-none absolute right-0 bottom-0 z-30 w-[48%] rounded-2xl border-[5px] border-[var(--bg-milk)] bg-[var(--bg-card)] shadow-[0_18px_42px_rgba(117,8,32,0.14)] sm:w-[45%] sm:border-[7px]"
              >
                <motion.div
                  style={{
                    y: enablePointerParallax ? detailPointerY : 0,
                  }}
                  className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-[var(--bg-linen)]"
                >
                  <ResponsiveImage
                    src={secondaryImage}
                    alt={secondaryAlt}
                    sizes="(max-width: 1023px) 44vw, 220px"
                    className="h-full w-full object-cover object-top"
                  />
                </motion.div>
              </motion.div>
            </div>
          </div>

          {/* Правая текстовая колонка */}
          <div className="text-center lg:col-span-6 lg:text-left">
            <MaskReveal>
              <h2 className="font-display text-[clamp(2rem,4vw,3.3rem)] leading-[1.02] font-bold tracking-[-0.015em] text-[var(--ink)]">
                {founder.name}
              </h2>
            </MaskReveal>

            <p className="mt-2.5 text-sm font-semibold tracking-[0.03em] text-[var(--accent)] sm:text-base">
              {founder.role}
            </p>

            <div className="mt-5 space-y-3.5 text-left text-sm leading-relaxed font-medium text-[var(--ink-muted)] sm:text-base">
              {founder.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <blockquote className="mt-5 border-l-2 border-[var(--accent)]/50 pl-4 text-left font-display text-lg leading-snug font-medium italic text-[var(--ink)] sm:mt-6 sm:pl-5 sm:text-2xl">
              «{founder.quote}»
            </blockquote>

            {/* 3 метрики в одну аккуратную строку даже на телефоне */}
            <div className="mt-7 grid grid-cols-3 border-t border-b border-[var(--border)]">
              {founder.metrics.map((metric, idx) => (
                <div
                  key={metric.id}
                  className={`py-4 text-left ${
                    idx > 0 ? 'border-l border-[var(--border)] pl-3 sm:pl-5' : ''
                  } pr-2 sm:pr-4`}
                >
                  <p className="font-display text-[25px] leading-none font-bold tabular-nums tracking-[-0.02em] whitespace-nowrap text-[var(--ink)] sm:text-4xl">
                    {metric.value}
                  </p>
                  <p className="mt-1.5 font-body text-[10px] leading-snug font-semibold tracking-[0.04em] text-[var(--ink-muted)] uppercase sm:text-xs">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-center gap-4 lg:justify-start">
              <a
                href={telegram.channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('founder_telegram_channel_click', {
                    channel: telegram.channelHandle,
                  })
                }
                className="group inline-flex items-center gap-2 border-b border-[var(--ink)]/30 pb-1 text-xs font-medium tracking-[0.12em] text-[var(--ink)] uppercase transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
              >
                <span>Telegram-канал {telegram.channelHandle}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
