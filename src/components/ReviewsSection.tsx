import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCheck,
  MessageSquareText,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { clubData, type ReviewItem } from '../data/clubData';
import { trackEvent } from '../lib/analytics';
import { ResponsiveImage } from './ResponsiveImage';
import { MaskReveal } from './motion/MaskReveal';
import { SheenButton } from './motion/SheenButton';

export interface ReviewsSectionProps {
  onJoinClick?: () => void;
  onModalOpenChange?: (isOpen: boolean) => void;
}

const MODAL_EASE = [0.16, 1, 0.3, 1] as const;

const TEXT_TIMESTAMPS: Record<string, string> = {
  'rev-1': '11:24',
};

export function ReviewsSection({
  onJoinClick,
  onModalOpenChange,
}: ReviewsSectionProps) {
  const { reviewsSection, reviews } = clubData;
  const prefersReducedMotion = useReducedMotion();

  const visibleReviews = useMemo(
    () =>
      reviewsSection.showDemoReviews
        ? reviews
        : reviews.filter((item) => !item.isPlaceholder),
    [reviews, reviewsSection.showDemoReviews],
  );

  const hasDemoItems = visibleReviews.some((item) => item.isPlaceholder);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const skipRestoreFocusRef = useRef(false);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeReviewModal, setActiveReviewModal] = useState<ReviewItem | null>(
    null,
  );

  const syncCarouselArrows = useCallback(() => {
    const el = carouselRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 8);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);

    const children = Array.from(el.children) as HTMLElement[];
    if (children.length > 0) {
      const baseLeft = children[0].offsetLeft;
      let closestIdx = 0;
      let minDiff = Infinity;
      for (let i = 0; i < children.length; i += 1) {
        const diff = Math.abs(children[i].offsetLeft - baseLeft - el.scrollLeft);
        if (diff < minDiff) {
          minDiff = diff;
          closestIdx = i;
        }
      }
      setActiveIndex(closestIdx);
    }
  }, []);

  useEffect(() => {
    syncCarouselArrows();
    window.addEventListener('resize', syncCarouselArrows);
    return () => window.removeEventListener('resize', syncCarouselArrows);
  }, [syncCarouselArrows, visibleReviews.length]);

  useEffect(() => {
    onModalOpenChange?.(Boolean(activeReviewModal));
  }, [activeReviewModal, onModalOpenChange]);

  useEffect(() => {
    return () => {
      onModalOpenChange?.(false);
    };
  }, [onModalOpenChange]);

  useEffect(() => {
    if (!activeReviewModal) return;

    skipRestoreFocusRef.current = false;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setActiveReviewModal(null);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (!skipRestoreFocusRef.current) {
        previousFocusRef.current?.focus();
      }
    };
  }, [activeReviewModal]);

  if (visibleReviews.length === 0) {
    return null;
  }

  const scrollCarousel = (direction: 'prev' | 'next') => {
    const el = carouselRef.current;
    if (!el) return;

    const cardWidth = Math.min(360, el.clientWidth * 0.84);
    el.scrollBy({
      left: direction === 'next' ? cardWidth : -cardWidth,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
    trackEvent('reviews_carousel_nav', { direction });
  };

  const scrollToIndex = (index: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const children = Array.from(el.children) as HTMLElement[];
    const target = children[index];
    if (!target || !children[0]) return;
    el.scrollTo({
      left: target.offsetLeft - children[0].offsetLeft,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
    trackEvent('reviews_carousel_nav', {
      direction: index > activeIndex ? 'next' : 'prev',
    });
  };

  const handleOpenReviewModal = (item: ReviewItem) => {
    setActiveReviewModal(item);
    trackEvent('review_video_open', { review_id: item.id });
  };

  const handleJoinFromModal = () => {
    const reviewId = activeReviewModal?.id;
    skipRestoreFocusRef.current = true;
    setActiveReviewModal(null);
    trackEvent('review_video_join_click', { review_id: reviewId });
    onJoinClick?.();
  };

  const showCarouselControls = canScrollPrev || canScrollNext;
  const activeModalHasVideo = Boolean(activeReviewModal?.videoUrl?.trim());

  return (
    <section
      id="reviews"
      className="bg-porcelain-grain relative border-t border-[var(--border)] py-12 sm:py-18 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 xl:px-12">
        <div className="flex flex-col items-center justify-between gap-5 border-b border-[var(--border)] pb-6 text-center lg:flex-row lg:items-end lg:pb-8 lg:text-left">
          <div className="max-w-2xl">
            <MaskReveal distance={20} duration={0.68}>
              <h2 className="font-display text-[clamp(1.85rem,3.6vw,3.15rem)] leading-[1.02] font-bold tracking-[-0.015em] text-ink uppercase">
                {reviewsSection.title}
              </h2>
            </MaskReveal>

            <MaskReveal delay={0.12} distance={16} duration={0.65}>
              <p className="mx-auto mt-3 max-w-xl font-body text-sm leading-relaxed font-medium text-ink-muted sm:text-base lg:mx-0">
                {reviewsSection.subtitle}
              </p>
            </MaskReveal>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3.5 lg:justify-end">
            {hasDemoItems && (
              <span className="rounded-full border border-[var(--border)] bg-card px-3 py-1.5 font-body text-[11px] tracking-[0.06em] text-ink-muted">
                {reviewsSection.demoNotice}
              </span>
            )}
            {showCarouselControls && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 font-body text-xs font-medium tracking-[0.08em] text-ink-muted uppercase">
                  <span>Листайте</span>
                  <span className="tabular-nums text-ink">
                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(visibleReviews.length).padStart(2, '0')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollCarousel('prev')}
                    disabled={!canScrollPrev}
                    aria-label="Предыдущие отзывы"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-ink bg-ink text-card shadow-sm transition-colors hover:border-accent hover:bg-accent disabled:cursor-not-allowed disabled:border-[var(--border)] disabled:bg-linen disabled:text-ink-muted/50 disabled:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:h-11 sm:w-11"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel('next')}
                    disabled={!canScrollNext}
                    aria-label="Следующие отзывы"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-ink bg-ink text-card shadow-sm transition-colors hover:border-accent hover:bg-accent disabled:cursor-not-allowed disabled:border-[var(--border)] disabled:bg-linen disabled:text-ink-muted/50 disabled:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:h-11 sm:w-11"
                  >
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div
          ref={carouselRef}
          onScroll={syncCarouselArrows}
          className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:mt-10 sm:gap-5"
        >
          {visibleReviews.map((item) => {
            if (item.type === 'text') {
              const timeStamp = TEXT_TIMESTAMPS[item.id] ?? '11:24';

              return (
                <article
                  key={item.id}
                  className="flex w-[84vw] max-w-[360px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[var(--border)] bg-card p-5 sm:w-[355px] sm:p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-linen font-display text-lg text-ink">
                          {item.author.slice(0, 1)}
                        </div>
                        <div>
                          <p className="font-body text-sm font-semibold text-ink">
                            {item.author}
                          </p>
                          <p className="font-body text-xs text-ink-muted">
                            {item.role}, {item.city}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-[var(--border)] bg-milk px-2.5 py-1 font-body text-[10px] tracking-[0.12em] whitespace-nowrap text-ink-muted uppercase">
                        <MessageSquareText
                          className="h-3 w-3 text-accent"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        Чат клуба
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl border border-[var(--border)] bg-milk/70 p-4">
                      <p className="font-body text-sm leading-relaxed font-medium text-ink">
                        «{item.quote}»
                      </p>
                      <div className="mt-2.5 flex items-center justify-end gap-1.5 text-[11px] text-ink-muted">
                        <span>{timeStamp}</span>
                        <CheckCheck
                          className="h-3.5 w-3.5 text-accent"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 pt-1">
                    {item.resultNote ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-champagne/45 px-3 py-1 font-body text-[11px] font-medium text-ink">
                        <Sparkles
                          className="h-3 w-3 text-accent"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        {item.resultNote}
                      </span>
                    ) : (
                      <span />
                    )}
                    {item.isPlaceholder && (
                      <span className="font-body text-[11px] text-ink-muted">
                        Пример
                      </span>
                    )}
                  </div>
                </article>
              );
            }

            if (item.type === 'transformation') {
              const isLandscape = item.imageAspect === 'landscape';

              return (
                <article
                  key={item.id}
                  className="group flex w-[84vw] max-w-[360px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-card sm:w-[355px]"
                >
                  <div
                    className={`relative w-full overflow-hidden bg-linen ${
                      isLandscape ? 'aspect-[5/4]' : 'aspect-[4/4.3]'
                    }`}
                  >
                    {item.image && (
                      <ResponsiveImage
                        src={item.image}
                        alt={item.imageAlt ?? item.author}
                        sizes="(max-width: 639px) 84vw, 355px"
                        className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
                          isLandscape ? 'object-center' : 'object-top'
                        }`}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A0B0F]/75 via-[#1A0B0F]/15 to-transparent"
                    />
                    {item.resultNote && (
                      <span className="absolute bottom-3 left-3.5 rounded-full bg-[#1A0B0F]/75 px-3 py-1 font-body text-[11px] font-medium text-white backdrop-blur-md">
                        {item.resultNote}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <p className="font-body text-sm leading-relaxed font-medium text-ink">
                      «{item.quote}»
                    </p>
                    <div className="mt-4 flex items-end justify-between gap-2 border-t border-[var(--border)] pt-3.5">
                      <div>
                        <p className="font-body text-sm font-semibold text-ink">
                          {item.author}
                        </p>
                        <p className="font-body text-xs text-ink-muted">
                          {item.role}, {item.city}
                        </p>
                      </div>
                      {item.isPlaceholder && (
                        <span className="font-body text-[11px] text-ink-muted">
                          Пример
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            }

            const hasVideo = Boolean(item.videoUrl?.trim());

            return (
              <article
                key={item.id}
                className="group relative flex w-[84vw] max-w-[360px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[#1A0B0F] text-white shadow-[0_12px_30px_rgba(117,8,32,0.1)] sm:w-[335px]"
              >
                <button
                  type="button"
                  onClick={() => handleOpenReviewModal(item)}
                  aria-label={
                    hasVideo
                      ? `Открыть видеоотзыв участницы ${item.author}`
                      : `Открыть отзыв участницы ${item.author}`
                  }
                  className="relative flex h-full min-h-[420px] w-full cursor-pointer flex-col justify-between text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  {item.image && (
                    <ResponsiveImage
                      src={item.image}
                      alt={item.imageAlt ?? item.author}
                      sizes="(max-width: 639px) 84vw, 335px"
                      className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A0B0F]/92 via-[#1A0B0F]/45 to-[#1A0B0F]/25"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2 p-4 sm:p-5">
                    <span className="rounded-full bg-[#1A0B0F]/70 px-3 py-1 font-body text-[10px] tracking-[0.14em] text-white uppercase backdrop-blur-md">
                      {hasVideo
                        ? 'Видеоотзыв ученицы'
                        : item.isPlaceholder
                          ? 'Пример отзыва'
                          : 'Отзыв участницы'}
                    </span>
                    {hasVideo && item.videoDuration && (
                      <span className="rounded-full bg-[#1A0B0F]/70 px-3 py-1 font-body text-[11px] font-medium text-[#E8D4DA] backdrop-blur-md">
                        {item.videoDuration}
                      </span>
                    )}
                  </div>

                  {hasVideo && (
                    <div className="relative z-10 my-auto flex justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-white/92 text-[#1A0B0F] transition-transform duration-300 group-hover:scale-105">
                        <Play
                          className="ml-0.5 h-5 w-5 fill-[#1A0B0F]"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  )}

                  <div className="relative z-10 mt-auto p-4 sm:p-5">
                    <p className="line-clamp-3 font-body text-sm leading-relaxed text-white/92">
                      «{item.quote}»
                    </p>
                    <div className="mt-3.5 flex items-end justify-between gap-2 border-t border-white/15 pt-3">
                      <div>
                        <p className="font-body text-sm font-semibold text-white">
                          {item.author}
                        </p>
                        <p className="font-body text-xs text-[#E8D4DA]">
                          {item.role}, {item.city}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 font-body text-[11px] tracking-[0.06em] whitespace-nowrap text-[#E8D4DA] uppercase">
                        <span>{hasVideo ? 'Смотреть' : 'Читать'}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        {showCarouselControls && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-0.5">
              {visibleReviews.map((item, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToIndex(idx)}
                    aria-label={`Перейти к отзыву ${idx + 1}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className="flex min-h-[36px] cursor-pointer items-center justify-center px-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span
                      className={`block h-2 rounded-full transition-all duration-300 ${
                        isCurrent ? 'w-6 bg-accent' : 'w-2 bg-ink/20 hover:bg-ink/40'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="font-body text-[11px] font-medium tracking-[0.08em] text-ink-muted uppercase">
              Листайте карточки
            </span>
          </div>
        )}
      </div>

      {/* Модальное окно отзыва / видеоотзыва */}
      <AnimatePresence>
        {activeReviewModal && (
          <motion.div
            key="video-review-backdrop"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setActiveReviewModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0B0F]/72 p-4 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="video-review-title"
              data-lenis-prevent
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 18, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 10, scale: 0.98 }
              }
              transition={{ duration: 0.28, ease: MODAL_EASE }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border)] bg-card p-5 sm:p-7"
            >
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setActiveReviewModal(null)}
                aria-label="Закрыть отзыв"
                className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-milk text-ink transition-colors hover:bg-linen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>

              <p className="font-body text-[11px] font-medium tracking-[0.2em] text-accent uppercase">
                {activeModalHasVideo
                  ? 'Видеоотзыв участницы'
                  : activeReviewModal.isPlaceholder
                    ? 'Пример отзыва участницы'
                    : 'Отзыв участницы'}
              </p>
              <h3
                id="video-review-title"
                className="mt-1.5 pr-10 font-display text-2xl leading-tight font-bold text-ink sm:text-3xl"
              >
                {activeReviewModal.author}
              </h3>
              <p className="mt-1 font-body text-xs text-ink-muted">
                {activeReviewModal.role}, {activeReviewModal.city}
                {activeModalHasVideo && activeReviewModal.videoDuration
                  ? ` · ${activeReviewModal.videoDuration}`
                  : ''}
              </p>

              {activeModalHasVideo ? (
                <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[#1A0B0F]">
                  <video
                    src={activeReviewModal.videoUrl}
                    poster={activeReviewModal.image}
                    controls
                    playsInline
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                activeReviewModal.image && (
                  <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-linen">
                    <ResponsiveImage
                      src={activeReviewModal.image}
                      alt={activeReviewModal.imageAlt ?? activeReviewModal.author}
                      sizes="(max-width: 512px) 90vw, 480px"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )
              )}

              <blockquote className="mt-4 rounded-xl border border-[var(--border)] bg-milk/70 p-4 font-body text-sm leading-relaxed text-ink sm:text-base">
                «{activeReviewModal.quote}»
              </blockquote>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <SheenButton
                  variant="primary"
                  size="md"
                  onClick={handleJoinFromModal}
                  className="w-full sm:w-auto"
                >
                  Вступить в клуб
                </SheenButton>
                <button
                  type="button"
                  onClick={() => setActiveReviewModal(null)}
                  className="cursor-pointer py-2 font-body text-xs font-medium tracking-[0.12em] text-ink-muted uppercase transition-colors hover:text-ink"
                >
                  Закрыть окно
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
