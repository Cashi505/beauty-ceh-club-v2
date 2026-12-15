import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock, Play, Sparkles, X } from 'lucide-react';
import {
  clubData,
  type BeforeAfterTechnique,
  type ClubLesson,
} from '../data/clubData';
import { trackEvent } from '../lib/analytics';
import {
  BeforeAfterSlider,
  getTechniqueTargetPosition,
} from './BeforeAfterSlider';
import { ResponsiveImage } from './ResponsiveImage';
import { MaskReveal } from './motion/MaskReveal';
import { SheenButton } from './motion/SheenButton';

export interface LibrarySectionProps {
  onJoinClick: () => void;
  onModalOpenChange?: (isOpen: boolean) => void;
}

const MODAL_EASE = [0.22, 1, 0.36, 1] as const;

export function LibrarySection({
  onJoinClick,
  onModalOpenChange,
}: LibrarySectionProps) {
  const { lessonsSection, lessons, beforeAfter } = clubData;
  const prefersReducedMotion = useReducedMotion();

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const skipRestoreFocusRef = useRef(false);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedLesson, setSelectedLesson] = useState<ClubLesson | null>(null);

  const [activeTechniqueId, setActiveTechniqueId] = useState<string>(
    beforeAfter.techniques[0]?.id ?? '',
  );
  const [sliderPosition, setSliderPosition] = useState<number>(38);

  const activeTechnique =
    beforeAfter.techniques.find((item) => item.id === activeTechniqueId) ??
    beforeAfter.techniques[0];

  const syncCarouselArrows = () => {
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
  };

  useEffect(() => {
    syncCarouselArrows();
    window.addEventListener('resize', syncCarouselArrows);
    return () => window.removeEventListener('resize', syncCarouselArrows);
  }, []);

  useEffect(() => {
    onModalOpenChange?.(Boolean(selectedLesson));
  }, [selectedLesson, onModalOpenChange]);

  useEffect(() => {
    return () => {
      onModalOpenChange?.(false);
    };
  }, [onModalOpenChange]);

  useEffect(() => {
    if (!selectedLesson) return;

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
        setSelectedLesson(null);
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
  }, [selectedLesson]);

  const scrollShelf = (direction: 'prev' | 'next') => {
    const el = carouselRef.current;
    if (!el) return;
    const cardStep = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'next' ? cardStep : -cardStep,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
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
  };

  const handleOpenLesson = (lesson: ClubLesson) => {
    setSelectedLesson(lesson);
    trackEvent('library_lesson_preview', { lesson_id: lesson.id });
  };

  const handleJoinFromLesson = () => {
    const lessonId = selectedLesson?.id;
    skipRestoreFocusRef.current = true;
    setSelectedLesson(null);
    trackEvent('library_lesson_join_click', { lesson_id: lessonId });
    onJoinClick();
  };

  const handleTechniqueChipClick = (technique: BeforeAfterTechnique) => {
    setActiveTechniqueId(technique.id);
    setSliderPosition(getTechniqueTargetPosition(technique.id));
    trackEvent('before_after_technique_select', { technique: technique.id });
  };

  const selectedHasVideo = Boolean(selectedLesson?.videoUrl?.trim());

  return (
    <section
      id="library"
      className="bg-porcelain-grain border-t border-[var(--border)] py-12 sm:py-18 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 xl:px-12">
        {/* Заголовок и кнопки переключения карусели */}
        <div className="flex flex-col items-center gap-5 text-center md:flex-row md:items-end md:justify-between md:text-left">
          <div className="max-w-2xl">
            <p className="font-body text-[11.5px] font-bold tracking-[0.2em] text-accent uppercase sm:text-xs">
              04 // {lessonsSection.eyebrow}
            </p>
            <MaskReveal className="mt-2.5">
              <h2 className="font-display text-[clamp(1.85rem,3.6vw,3.1rem)] leading-[1.04] font-bold tracking-[-0.015em] text-[var(--ink)]">
                {lessonsSection.title}
              </h2>
            </MaskReveal>
            <p className="mx-auto mt-3 max-w-xl font-body text-sm leading-relaxed font-medium text-[var(--ink-muted)] sm:text-base md:mx-0">
              {lessonsSection.subtitle}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 md:justify-end">
            <div className="flex items-center gap-2 font-body text-xs font-medium tracking-[0.08em] text-ink-muted uppercase">
              <span>Листайте</span>
              <span className="tabular-nums text-ink">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(lessons.length).padStart(2, '0')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollShelf('prev')}
                disabled={!canScrollPrev}
                aria-label="Предыдущий урок"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-ink bg-ink text-card shadow-sm transition-colors duration-200 hover:border-accent hover:bg-accent disabled:cursor-not-allowed disabled:border-[var(--border)] disabled:bg-linen disabled:text-ink-muted/50 disabled:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:h-11 sm:w-11"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => scrollShelf('next')}
                disabled={!canScrollNext}
                aria-label="Следующий урок"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-ink bg-ink text-card shadow-sm transition-colors duration-200 hover:border-accent hover:bg-accent disabled:cursor-not-allowed disabled:border-[var(--border)] disabled:bg-linen disabled:text-ink-muted/50 disabled:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:h-11 sm:w-11"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>

        {/* Карусель уроков */}
        <div
          ref={carouselRef}
          onScroll={syncCarouselArrows}
          className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:mt-10 sm:gap-5"
        >
          {lessons.map((lesson, index) => {
            const hasVideo = Boolean(lesson.videoUrl?.trim());

            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleOpenLesson(lesson)}
                className="group relative w-[82vw] max-w-[360px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] text-left shadow-[0_10px_28px_rgba(117,8,32,0.06)] transition-all duration-300 hover:border-accent/35 hover:shadow-[0_14px_34px_rgba(117,8,32,0.12)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:w-[330px] lg:w-[355px]"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-linen)]">
                  <ResponsiveImage
                    src={lesson.image}
                    alt={lesson.imageAlt}
                    sizes="(max-width: 639px) 82vw, 355px"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#1A0B0F]/88 via-[#1A0B0F]/22 to-[#1A0B0F]/15"
                  />

                  <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#1A0B0F]/70 px-3 py-1 text-[10px] font-medium tracking-[0.14em] text-white uppercase backdrop-blur-md">
                      {lesson.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1A0B0F]/70 px-3 py-1 text-[11px] font-medium tracking-[0.04em] text-white backdrop-blur-md">
                      <Clock className="h-3 w-3 text-[var(--champagne)]" strokeWidth={1.75} />
                      {lesson.duration}
                    </span>
                  </div>

                  <div className="absolute inset-x-3.5 bottom-3.5 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] tracking-[0.16em] text-[var(--champagne)] uppercase">
                        Урок 0{index + 1}
                      </p>
                      <h3 className="mt-0.5 font-display text-[21px] leading-[1.12] font-bold text-white sm:text-[23px]">
                        {lesson.title}
                      </h3>
                    </div>

                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--champagne)]/75 bg-[#1A0B0F]/65 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)]"
                    >
                      {hasVideo ? (
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                      ) : (
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] px-4 py-3">
                  <span className="font-body text-xs font-medium text-[var(--ink-muted)]">
                    {lesson.techniques.length} ключевые техники
                  </span>
                  <span className="font-body text-xs font-semibold tracking-[0.06em] whitespace-nowrap text-[var(--accent)] uppercase transition-colors group-hover:text-[var(--ink)]">
                    {hasVideo ? 'Смотреть превью' : 'Программа урока'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {(canScrollPrev || canScrollNext) && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-1.5">
              {lessons.map((lesson, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => scrollToIndex(idx)}
                    aria-label={`Перейти к уроку ${idx + 1}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                      isCurrent ? 'w-6 bg-accent' : 'w-2 bg-ink/20 hover:bg-ink/40'
                    }`}
                  />
                );
              })}
            </div>
            <span className="font-body text-[11px] font-medium tracking-[0.08em] text-ink-muted uppercase">
              Листайте карточки
            </span>
          </div>
        )}

        {/* Разделитель */}
        <div className="my-10 border-t border-[var(--border)] sm:my-16" />

        {/* Интерактивный разворот До / После */}
        <div className="mx-auto grid max-w-[1080px] grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          <div className="text-center lg:col-span-6 lg:text-left">
            <p className="font-body text-[11.5px] font-bold tracking-[0.2em] text-accent uppercase sm:text-xs">
              05 // {beforeAfter.eyebrow}
            </p>
            <MaskReveal className="mt-2.5">
              <h3 className="font-display text-[clamp(1.75rem,3.2vw,2.65rem)] leading-[1.06] font-bold tracking-[-0.01em] text-[var(--ink)]">
                {beforeAfter.title}
              </h3>
            </MaskReveal>
            <p className="mx-auto mt-3 max-w-md font-body text-sm leading-relaxed font-medium text-[var(--ink-muted)] sm:text-base lg:mx-0">
              {beforeAfter.subtitle}
            </p>

            {/* Десктопные кнопки техник: 3 одинаковые по размеру строки без висячей кнопки */}
            <div className="mt-6 hidden max-w-md grid-cols-1 gap-2.5 lg:grid">
              {beforeAfter.techniques.map((technique, idx) => {
                const isSelected = technique.id === activeTechnique?.id;
                return (
                  <button
                    key={technique.id}
                    type="button"
                    onClick={() => handleTechniqueChipClick(technique)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-xs font-semibold tracking-[0.04em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_8px_20px_rgba(117,8,32,0.22)]'
                        : 'border-[var(--ink)]/15 bg-[var(--bg-card)] text-[var(--ink)] hover:border-[var(--accent)]/40'
                    }`}
                  >
                    <span>{technique.label}</span>
                    <span
                      className={`font-display text-base leading-none ${
                        isSelected ? 'text-[#E8D4DA]' : 'text-[var(--accent)]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeTechnique && (
              <div className="mt-5 hidden border-t border-[var(--border)] pt-4 lg:block">
                <p className="text-[11px] font-bold tracking-[0.18em] text-[var(--accent)] uppercase">
                  Акцент урока
                </p>
                <p className="mt-1.5 text-sm leading-relaxed font-medium text-[var(--ink)] sm:text-base">
                  {activeTechnique.detail}
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <BeforeAfterSlider
              activeTechniqueId={activeTechniqueId}
              onTechniqueSelect={handleTechniqueChipClick}
              position={sliderPosition}
              onPositionChange={setSliderPosition}
              showTechniqueChips={false}
              className="mx-auto max-w-[500px] lg:mx-0 lg:ml-auto"
            />

            {/* Мобильная версия: 3 одинаковые по размеру кнопки под фотографией */}
            <div className="mx-auto mt-4 max-w-[540px] lg:hidden">
              <div className="mx-auto grid max-w-md grid-cols-1 gap-2">
                {beforeAfter.techniques.map((technique, idx) => {
                  const isSelected = technique.id === activeTechnique?.id;
                  return (
                    <button
                      key={technique.id}
                      type="button"
                      onClick={() => handleTechniqueChipClick(technique)}
                      aria-pressed={isSelected}
                      className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-2 text-left text-xs font-medium tracking-[0.03em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        isSelected
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_8px_20px_rgba(117,8,32,0.22)]'
                          : 'border-[var(--ink)]/15 bg-[var(--bg-card)] text-[var(--ink)] hover:border-[var(--accent)]/40'
                      }`}
                    >
                      <span>{technique.label}</span>
                      <span
                        className={`font-display text-base leading-none ${
                          isSelected ? 'text-[#E8D4DA]' : 'text-[var(--accent)]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeTechnique && (
                <div className="mt-3.5 border-t border-[var(--border)] pt-3 text-center">
                  <p className="text-[11px] font-medium tracking-[0.16em] text-[var(--accent)] uppercase">
                    Акцент урока
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--ink)]">
                    {activeTechnique.detail}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Модальное окно программы / видеопревью урока */}
      <AnimatePresence>
        {selectedLesson && (
          <motion.div
            key="lesson-preview-backdrop"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setSelectedLesson(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0B0F]/72 p-4 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="lesson-modal-title"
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
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-[0_24px_60px_rgba(26,11,15,0.32)]"
            >
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setSelectedLesson(null)}
                aria-label="Закрыть окно урока"
                className="absolute top-3.5 right-3.5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#1A0B0F]/65 text-white backdrop-blur-md transition-colors hover:bg-[#1A0B0F]/85 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>

              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-linen)]">
                {selectedHasVideo ? (
                  <video
                    src={selectedLesson.videoUrl}
                    poster={selectedLesson.image}
                    controls
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <ResponsiveImage
                      src={selectedLesson.image}
                      alt={selectedLesson.imageAlt}
                      sizes="(max-width: 672px) 92vw, 672px"
                      className="h-full w-full object-cover object-[50%_18%]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#1A0B0F]/84 via-[#1A0B0F]/20 to-transparent"
                    />
                    <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 sm:inset-x-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#1A0B0F]/65 px-3 py-1 text-[10px] font-medium tracking-[0.14em] text-white uppercase backdrop-blur-md">
                          {selectedLesson.category}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1A0B0F]/65 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                          <Clock className="h-3.5 w-3.5 text-[var(--champagne)]" strokeWidth={1.75} />
                          {selectedLesson.duration}
                        </span>
                      </div>
                      <span className="rounded-full border border-white/20 bg-[#1A0B0F]/70 px-3 py-1 text-[11px] text-[#E8D4DA] backdrop-blur-md">
                        Полный урок доступен в клубе
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="p-5 sm:p-7">
                <p className="font-body text-[11px] font-medium tracking-[0.18em] text-accent uppercase">
                  {selectedHasVideo ? 'Видеопревью урока' : 'Программа урока'}
                </p>
                <h3
                  id="lesson-modal-title"
                  className="mt-1.5 font-display text-2xl leading-[1.1] font-bold text-[var(--ink)] sm:text-3xl"
                >
                  {selectedLesson.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed font-medium text-[var(--ink-muted)] sm:text-base">
                  {selectedLesson.description}
                </p>

                <div className="mt-5 border-t border-[var(--border)] pt-4">
                  <p className="flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] text-[var(--ink-muted)] uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                    Что разберём в уроке
                  </p>
                  <ul className="mt-2.5 divide-y divide-[var(--border)]">
                    {selectedLesson.techniques.map((technique, idx) => (
                      <li
                        key={technique}
                        className="flex items-baseline gap-3.5 py-2.5 text-sm text-[var(--ink)] sm:text-base"
                      >
                        <span className="font-display text-lg text-[var(--accent)]">
                          0{idx + 1}
                        </span>
                        <span>{technique}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <SheenButton
                    variant="primary"
                    size="md"
                    onClick={handleJoinFromLesson}
                    className="w-full sm:w-auto"
                  >
                    Открыть доступ в клубе
                  </SheenButton>
                  <button
                    type="button"
                    onClick={() => setSelectedLesson(null)}
                    className="cursor-pointer py-2 text-xs font-medium tracking-[0.12em] text-[var(--ink-muted)] uppercase transition-colors hover:text-[var(--ink)]"
                  >
                    Вернуться к библиотеке
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
