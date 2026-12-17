import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Gem, Layers, PlaySquare, Radio, type LucideIcon } from 'lucide-react';
import { clubData } from '../data/clubData';
import { scrollToTarget } from '../lib/useLenis';
import { trackEvent } from '../lib/analytics';
import { ResponsiveImage } from './ResponsiveImage';
import { SheenButton } from './motion/SheenButton';

export interface HeroSectionProps {
  onJoinClick: () => void;
}

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

const HIGHLIGHT_ICONS: Record<string, LucideIcon> = {
  lessons: PlaySquare,
  streams: Radio,
  reviews: Layers,
  price: Gem,
};

function renderHighlightValue(id: string, fallbackValue: string) {
  switch (id) {
    case 'lessons':
      return (
        <>
          <span className="block text-[19px] leading-none font-extrabold tabular-nums text-accent sm:text-[22px]">
            50+
          </span>
          <span className="mt-0.5 block text-[13px] leading-tight font-bold text-ink sm:text-[14.5px]">
            уроков
          </span>
        </>
      );
    case 'streams':
      return (
        <span className="inline-flex flex-wrap items-baseline justify-center gap-x-1 leading-tight">
          <span className="text-[19px] leading-none font-extrabold tabular-nums text-accent sm:text-[22px]">
            4
          </span>
          <span className="text-[13px] font-bold text-ink sm:text-[14.5px]">
            эфира
          </span>
        </span>
      );
    case 'reviews':
      return (
        <span className="block text-[13px] leading-[1.15] font-bold text-ink sm:text-[14.5px]">
          Разборы
          <br />
          работ
        </span>
      );
    case 'price':
      return (
        <span className="text-[11.5px] leading-tight font-bold tabular-nums whitespace-nowrap sm:text-[14px]">
          <span className="text-ink">от </span>
          <span className="text-[13px] font-extrabold text-accent sm:text-[16px]">
            967&nbsp;₽
          </span>
          <span className="text-ink">/мес</span>
        </span>
      );
    default:
      return <span className="text-[13px] font-bold text-ink sm:text-[14.5px]">{fallbackValue}</span>;
  }
}

export function HeroSection({ onJoinClick }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [hasFinePointer, setHasFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(pointer: fine)');
    const update = () => setHasFinePointer(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Независимые процентные скорости для 4 глубинных слоёв (без обрезки головы и без зазоров)
  const backdropY = useTransform(scrollYProgress, [0, 1], ['-3%', '8%']);
  const sandwichedTypeY = useTransform(scrollYProgress, [0, 1], ['2%', '-12%']);
  const subjectY = useTransform(scrollYProgress, [0, 1], ['0%', '-5%']);
  const nearAccentY = useTransform(scrollYProgress, [0, 1], ['0%', '-6%']);
  const floatingCardY = useTransform(scrollYProgress, [0, 1], [20, -80]);
  const tickerScrollX = useTransform(scrollYProgress, [0, 1], [0, -100]);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPointerX = useSpring(pointerX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 120, damping: 24, mass: 0.6 });

  const frameRotateY = useTransform(smoothPointerX, [-1, 1], [-5, 5]);
  const frameRotateX = useTransform(smoothPointerY, [-1, 1], [4, -4]);
  const sheenX = useTransform(smoothPointerX, [-1, 1], ['-18%', '18%']);
  const sheenY = useTransform(smoothPointerY, [-1, 1], ['-12%', '12%']);

  const backdropPointerX = useTransform(smoothPointerX, [-1, 1], [-14, 14]);
  const backdropPointerY = useTransform(smoothPointerY, [-1, 1], [-10, 10]);
  const sandwichedPointerX = useTransform(smoothPointerX, [-1, 1], [18, -18]);
  const sandwichedPointerY = useTransform(smoothPointerY, [-1, 1], [12, -12]);
  const subjectPointerX = useTransform(smoothPointerX, [-1, 1], [-16, 16]);
  const subjectPointerY = useTransform(smoothPointerY, [-1, 1], [-8, 8]);
  const nearPointerX = useTransform(smoothPointerX, [-1, 1], [20, -20]);
  const nearPointerY = useTransform(smoothPointerY, [-1, 1], [12, -12]);
  const floatPointerX = useTransform(smoothPointerX, [-1, 1], [26, -26]);
  const floatPointerY = useTransform(smoothPointerY, [-1, 1], [18, -18]);

  const enablePointerParallax = hasFinePointer && !prefersReducedMotion;

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (!enablePointerParallax || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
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

  const handleJoin = () => {
    trackEvent('hero_join_click');
    onJoinClick();
  };

  const handlePosterScroll = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    trackEvent('hero_poster_anchor_click');
    scrollToTarget('#poster');
  };

  const tickerSequence = clubData.brand.tickerItems.join('  ·  ');

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="bg-porcelain-grain relative flex flex-col justify-between pt-12 lg:min-h-[calc(100svh-1px)] lg:pt-20"
    >
      {/* Основная сетка первого экрана */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-4 pt-2 pb-7 sm:px-8 sm:pt-5 sm:pb-9 lg:px-10 lg:py-6 xl:px-12">
        <div className="mx-auto grid w-full max-w-[1220px] grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8 xl:gap-12">
          {/* Левая/центральная колонка: композиция по референсу */}
          <div className="order-1 text-center lg:col-span-7">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
              className="flex items-center justify-center gap-3.5"
            >
              <span className="h-px w-8 bg-accent/65 sm:w-10" aria-hidden="true" />
              <span className="font-body text-[12.5px] font-bold tracking-[0.22em] whitespace-nowrap text-ink uppercase sm:text-[13px]">
                СЕЗОН 2026
              </span>
              <span className="h-px w-8 bg-accent/65 sm:w-10" aria-hidden="true" />
            </motion.div>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: EDITORIAL_EASE }}
              className="mt-3 font-body text-[15px] leading-[1.3] font-bold tracking-[0.18em] text-ink uppercase sm:mt-3.5 sm:text-[17px]"
            >
              ЗАКРЫТЫЙ КЛУБ
              <br />
              АННЫ ВОРОБЕЙ
            </motion.p>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.08, ease: EDITORIAL_EASE }}
              className="mt-3 font-display font-extrabold tracking-[0.01em] uppercase sm:mt-4"
            >
              <span className="block whitespace-nowrap text-[clamp(2.85rem,11.2vw,4.75rem)] leading-[0.94] text-ink lg:text-[clamp(3.35rem,5vw,4.85rem)]">
                BEAUTY ЦЕХ
              </span>
              <span
                aria-label="CLUB"
                className="mt-1 inline-flex items-baseline justify-center text-[clamp(3.9rem,15.5vw,6.2rem)] leading-[0.86] text-accent lg:text-[clamp(4.2rem,6.4vw,6.1rem)]"
              >
                <span>C</span>
                <img
                  src="/images/lipstick-L.png"
                  alt="L"
                  className="pointer-events-none relative z-10 ml-[0.01em] -mr-[0.09em] inline-block h-[1.12em] w-auto translate-y-[0.08em] object-contain select-none drop-shadow-[0_6px_14px_rgba(117,8,32,0.18)]"
                />
                <span>UB</span>
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14, ease: EDITORIAL_EASE }}
              className="mx-auto mt-4 max-w-lg font-body text-[16px] leading-snug font-bold tracking-[-0.01em] text-ink sm:mt-5 sm:text-[19px]"
            >
              Клуб визажистов и мастеров по причёскам
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: EDITORIAL_EASE }}
              className="mt-2.5 flex flex-wrap items-center justify-center gap-2 font-body text-[11.5px] font-semibold tracking-[0.16em] text-ink uppercase sm:gap-3 sm:text-[12.5px]"
            >
              <span>ОБУЧАЙСЯ</span>
              <span className="text-accent/55" aria-hidden="true">|</span>
              <span>ВДОХНОВЛЯЙСЯ</span>
              <span className="text-accent/55" aria-hidden="true">|</span>
              <span>РАСТИ</span>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: EDITORIAL_EASE }}
              className="mt-5 flex flex-col items-center gap-4 sm:mt-6"
            >
              <SheenButton
                variant="primary"
                size="lg"
                onClick={handleJoin}
                className="w-full max-w-[350px] whitespace-nowrap sm:w-auto sm:min-w-[320px]"
              >
                {clubData.brand.ctaPrimary}
              </SheenButton>

              <a
                href="#poster"
                onClick={handlePosterScroll}
                className="group inline-flex items-center justify-center gap-2 border-b-[1.5px] border-accent pb-1 font-body text-[12.5px] font-bold tracking-[0.09em] whitespace-nowrap text-accent uppercase transition-colors hover:border-[var(--accent-hover)] hover:text-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] sm:text-[13.5px]"
              >
                <span>{clubData.brand.ctaSecondary}</span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" />
              </a>
            </motion.div>

            {/* Линейка из 4 преимуществ с бордовыми иконками */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28, ease: EDITORIAL_EASE }}
              className="mx-auto mt-6 grid max-w-[560px] grid-cols-[0.86fr_0.9fr_1fr_1.24fr] divide-x divide-ink/14 border-t border-ink/10 pt-5 sm:grid-cols-4 lg:max-w-[600px]"
            >
              {clubData.brand.heroHighlights.map((item) => {
                const IconComponent = HIGHLIGHT_ICONS[item.id] ?? Gem;
                const isPrice = item.id === 'price';
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col items-center text-center sm:px-3 ${
                      isPrice ? 'px-2' : 'px-1'
                    }`}
                  >
                    <IconComponent
                      className="mb-2 h-5 w-5 shrink-0 text-accent sm:h-6 sm:w-6"
                      strokeWidth={1.65}
                      aria-hidden="true"
                    />
                    <div className="font-body">
                      {renderHighlightValue(item.id, item.value)}
                    </div>
                    <p className="mt-1 font-body text-[10px] leading-[1.25] font-medium text-ink-muted sm:text-[11.5px]">
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Правая колонка: 4-слойная 2.5D-сцена с 3D-наклоном и типографикой за силуэтом */}
          <div className="relative order-2 flex justify-center lg:col-span-5 lg:justify-end">
            <div className="relative w-full max-w-[390px] [perspective:1100px] sm:max-w-[430px] lg:max-w-[440px] xl:max-w-[475px]">
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, scale: 1.03 }
                }
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
                style={{
                  rotateY: enablePointerParallax ? frameRotateY : 0,
                  rotateX: enablePointerParallax ? frameRotateX : 0,
                  transformStyle: 'preserve-3d',
                  willChange: enablePointerParallax ? 'transform' : 'auto',
                }}
                className="relative aspect-[3/4] w-full overflow-hidden rounded-[24px] border border-ink/8 bg-linen shadow-[0_24px_56px_rgba(117,8,32,0.14)] lg:rounded-[28px]"
              >
                {/* Слой 1 (z-scene): студийный фон со шторами */}
                <motion.div
                  className="pointer-events-none absolute inset-0 z-0"
                  style={{
                    y: prefersReducedMotion ? 0 : backdropY,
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
                      src="/images/parallax/hero-backdrop.png"
                      alt=""
                      aria-hidden="true"
                      fetchPriority="high"
                      className="h-full w-full object-cover object-top select-none"
                    />
                  </motion.div>
                </motion.div>

                {/* Слой 2 (Z-Sandwiched): две полосы типографики по краям и за силуэтом модели */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-3 py-[6%] text-center select-none"
                  style={{
                    y: prefersReducedMotion ? 0 : sandwichedTypeY,
                    x: enablePointerParallax ? sandwichedPointerX : 0,
                    willChange: prefersReducedMotion ? 'auto' : 'transform',
                  }}
                >
                  <motion.div
                    style={{
                      y: enablePointerParallax ? sandwichedPointerY : 0,
                    }}
                    className="w-full"
                  >
                    <p className="font-display text-[clamp(2.5rem,5.8vw,4.6rem)] leading-[0.9] font-light tracking-[0.22em] text-[#FAFAFA]/80 uppercase">
                      BEAUTY
                    </p>
                  </motion.div>

                  <motion.div
                    style={{
                      y: enablePointerParallax ? sandwichedPointerY : 0,
                    }}
                    className="mb-[22%] flex w-full items-center justify-between px-1 font-display text-[clamp(1.65rem,3.6vw,2.85rem)] leading-none font-light tracking-[0.26em] text-[#E8D4DA]/85 uppercase"
                  >
                    <span>ЦЕХ</span>
                    <span className="italic">CLUB</span>
                  </motion.div>
                </motion.div>

                {/* Слой 3 (z-mid): вырезанный портрет модели с прозрачным альфа-каналом */}
                <motion.div
                  className="pointer-events-none absolute inset-0 z-20"
                  style={{
                    y: prefersReducedMotion ? 0 : subjectY,
                    x: enablePointerParallax ? subjectPointerX : 0,
                    scale: prefersReducedMotion ? 1 : 1.1,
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
                      src="/images/parallax/hero-subject.png"
                      alt={clubData.brand.heroImageAlt}
                      fetchPriority="high"
                      className="h-full w-full object-cover object-top select-none"
                    />
                  </motion.div>
                </motion.div>

                {/* Слой 4 (z-near): мягкий акцент переднего плана в правом нижнем углу */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30"
                  style={{
                    y: prefersReducedMotion ? 0 : nearAccentY,
                    x: enablePointerParallax ? nearPointerX : 0,
                    scale: prefersReducedMotion ? 1 : 1.16,
                    willChange: prefersReducedMotion ? 'auto' : 'transform',
                  }}
                >
                  <motion.div
                    className="h-full w-full"
                    style={{
                      y: enablePointerParallax ? nearPointerY : 0,
                    }}
                  >
                    <img
                      src="/images/parallax/hero-foreground-accent.png"
                      alt=""
                      className="h-full w-full object-cover object-bottom select-none"
                    />
                  </motion.div>
                </motion.div>

                {/* Динамический световой блик при движении курсора */}
                {enablePointerParallax && (
                  <motion.div
                    aria-hidden="true"
                    style={{ x: sheenX, y: sheenY }}
                    className="pointer-events-none absolute -inset-12 z-30 bg-[radial-gradient(circle_at_50%_40%,rgba(250,250,250,0.14),transparent_58%)]"
                  />
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 bg-gradient-to-t from-[#1A0B0F]/22 via-transparent to-transparent"
                />
              </motion.div>

              {/* Вторая карточка для широких экранов */}
              <motion.div
                style={{ y: prefersReducedMotion ? 0 : floatingCardY }}
                className="pointer-events-none absolute z-40 hidden xl:block xl:-bottom-4 xl:-left-8 xl:w-[148px] 2xl:-left-12 2xl:w-[162px]"
              >
                <motion.div
                  style={{
                    x: enablePointerParallax ? floatPointerX : 0,
                    y: enablePointerParallax ? floatPointerY : 0,
                  }}
                >
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2, ease: EDITORIAL_EASE }}
                    className="overflow-hidden rounded-2xl border border-[var(--border)] bg-card p-1.5 shadow-[0_20px_48px_rgba(117,8,32,0.16)]"
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden rounded-xl bg-linen">
                      <ResponsiveImage
                        src={clubData.brand.heroFloatingImage}
                        alt={clubData.brand.heroFloatingImageAlt}
                        priority
                        sizes="170px"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <p className="mt-1.5 px-1 pb-0.5 font-body text-[11px] leading-tight font-medium tracking-[0.02em] text-ink-muted">
                      {clubData.brand.heroFloatingCaption}
                    </p>
                  </motion.div>
                </motion.div>
              </motion.div>

              <p className="mt-3 text-center font-body text-xs font-medium tracking-[0.04em] text-ink-muted lg:text-right xl:hidden">
                {clubData.brand.heroFloatingCaption}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Бегущая строка направлений с ускорением при прокрутке */}
      <div className="relative z-10 w-full border-y border-[var(--border)] bg-linen/85 py-2.5 sm:py-3">
        <div className="overflow-hidden whitespace-nowrap">
          <motion.div
            style={{
              x: prefersReducedMotion ? 0 : tickerScrollX,
              willChange: prefersReducedMotion ? 'auto' : 'transform',
            }}
          >
            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : { x: ['0%', '-50%'] }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : {
                      repeat: Infinity,
                      repeatType: 'loop',
                      duration: 28,
                      ease: 'linear',
                    }
              }
              className="inline-flex w-max items-center"
            >
              <span className="pr-8 font-body text-[11px] font-semibold tracking-[0.2em] text-accent/85 uppercase sm:text-xs">
                {tickerSequence}  ·  {tickerSequence}
              </span>
              <span
                aria-hidden="true"
                className="pr-8 font-body text-[11px] font-semibold tracking-[0.2em] text-accent/85 uppercase sm:text-xs"
              >
                {tickerSequence}  ·  {tickerSequence}
              </span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
