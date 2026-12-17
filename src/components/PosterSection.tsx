import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Calendar, ChevronDown, ChevronUp, Clock, PlayCircle, Sparkles, X } from 'lucide-react';
import { clubData, type PosterEvent } from '../data/clubData';
import { trackEvent } from '../lib/analytics';
import { ResponsiveImage } from './ResponsiveImage';
import { MaskReveal } from './motion/MaskReveal';
import { ParallaxFrame } from './motion/ParallaxFrame';
import { SheenButton } from './motion/SheenButton';

export interface PosterSectionProps {
  onJoinClick: (tariffId?: string) => void;
}

interface EventStatusInfo {
  isPast: boolean;
  badgeText: string;
  detailNote: string;
  ctaLabel: string;
}

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPosterEventStatus(
  eventItem: PosterEvent,
  todayIso: string,
): EventStatusInfo {
  const isPast = Boolean(eventItem.isoDate && eventItem.isoDate < todayIso);

  if (isPast) {
    if (eventItem.recordingStatus === 'available') {
      return {
        isPast: true,
        badgeText: 'В записи',
        detailNote:
          'Эфир уже прошёл, полная запись в HD и список продуктов уже открыты в библиотеке клуба.',
        ctaLabel: 'Смотреть в записи',
      };
    }
    if (eventItem.recordingStatus === 'processing') {
      return {
        isPast: true,
        badgeText: 'Прошёл · запись готовится',
        detailNote:
          'Эфир уже состоялся, запись обрабатывается и скоро появится в библиотеке клуба.',
        ctaLabel: 'Открыть доступ к клубу',
      };
    }
    return {
      isPast: true,
      badgeText: 'Прошёл',
      detailNote:
        'Эфир уже состоялся. Материалы и разборы клуба доступны участницам в закрытом канале.',
      ctaLabel: 'Открыть доступ к клубу',
    };
  }

  return {
    isPast: false,
    badgeText: 'Предстоит',
    detailNote:
      'Прямой эфир с ответами на вопросы. Запись в HD и список использованных продуктов сохраняются в библиотеке клуба.',
    ctaLabel: 'Попасть на эфир',
  };
}

function formatEventTime(eventItem: PosterEvent): string {
  const time = eventItem.time?.trim();
  if (!time) return '';
  const tz = eventItem.timezone?.trim();
  return tz ? `${time} ${tz}` : time;
}

export function PosterSection({ onJoinClick }: PosterSectionProps) {
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const todayIso = useMemo(() => getLocalTodayIso(), []);
  const eventsWithStatus = useMemo(
    () =>
      clubData.posterEvents.map((eventItem) => ({
        eventItem,
        status: getPosterEventStatus(eventItem, todayIso),
      })),
    [todayIso],
  );

  const pastCount = eventsWithStatus.filter((e) => e.status.isPast).length;
  const upcomingCount = eventsWithStatus.length - pastCount;
  const selectedEntry =
    eventsWithStatus.find((e) => e.eventItem.id === selectedEventId) ?? null;

  const handleCardClick = (eventItem: PosterEvent) => {
    trackEvent('poster_card_click', { event_id: eventItem.id });
    setSelectedEventId((prev) => (prev === eventItem.id ? null : eventItem.id));
  };

  const handleJoin = (source: string) => {
    trackEvent('poster_join_click', { source });
    onJoinClick();
  };

  return (
    <section
      id="poster"
      className="relative border-y border-[var(--border)] bg-linen py-12 sm:py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-8 xl:gap-10">
          {/* Левая колонка: заголовок, статус прошедших/предстоящих, кнопка */}
          <div className="text-center lg:col-span-4 lg:text-left xl:col-span-3">
            <div className="lg:sticky lg:top-24">
              <MaskReveal distance={20} duration={0.68}>
                <h2 className="font-display text-[clamp(1.85rem,3.3vw,2.85rem)] leading-[1.02] font-bold tracking-[-0.015em] text-ink uppercase">
                  {clubData.posterSection.title}
                </h2>
              </MaskReveal>

              <MaskReveal delay={0.12} distance={16} duration={0.65}>
                <p className="mt-3.5 font-body text-sm font-semibold text-ink">
                  Афиша: {clubData.posterSection.monthLabel}
                </p>
                {pastCount > 0 && upcomingCount > 0 && (
                  <p className="mt-1 font-body text-xs font-semibold text-accent">
                    {pastCount} уже в записи · {upcomingCount} предстоят
                  </p>
                )}
                <p className="mx-auto mt-2 max-w-md font-body text-sm leading-relaxed font-medium text-ink-muted lg:mx-0">
                  {clubData.posterSection.subtitle}
                </p>
              </MaskReveal>

              <MaskReveal
                delay={0.18}
                distance={14}
                duration={0.65}
                className="mt-5 flex justify-center lg:mt-6 lg:block"
              >
                <SheenButton
                  variant="primary"
                  size="sm"
                  onClick={() => handleJoin('poster_sidebar')}
                  className="w-full sm:w-auto lg:w-full lg:px-4"
                >
                  Забронировать место в клубе
                </SheenButton>
              </MaskReveal>
            </div>
          </div>

          {/* Правая колонка: карточки + раскрытие прямо под карточкой на < xl */}
          <div className="lg:col-span-8 xl:col-span-9">
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:items-stretch">
              {eventsWithStatus.map(({ eventItem, status }, index) => {
                const isSelected = selectedEventId === eventItem.id;
                const formattedTime = formatEventTime(eventItem);

                return (
                  <div key={eventItem.id} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => handleCardClick(eventItem)}
                      aria-expanded={isSelected}
                      aria-controls={`poster-inline-detail-${eventItem.id}`}
                      className={`group flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-card text-left transition-all duration-300 xl:h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        isSelected
                          ? 'border-accent shadow-[0_16px_38px_rgba(117,8,32,0.14)]'
                          : 'border-[var(--border)] shadow-[0_8px_24px_rgba(26,11,15,0.04)] hover:border-accent/30 hover:shadow-[0_14px_32px_rgba(117,8,32,0.09)]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[var(--border)] bg-milk/70 px-3 py-2.5">
                        <span className="inline-flex items-center gap-1.5 font-body text-[11px] font-semibold tabular-nums tracking-[0.04em] text-ink">
                          <Calendar className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                          <span>{eventItem.date}</span>
                          {formattedTime && (
                            <span className="text-ink-muted">· {formattedTime}</span>
                          )}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-body text-[10px] font-semibold tracking-[0.06em] uppercase ${
                            status.isPast
                              ? 'bg-[#1A0B0F]/88 text-white'
                              : 'bg-accent text-white'
                          }`}
                        >
                          {status.isPast && eventItem.recordingStatus === 'available' && (
                            <PlayCircle className="h-3 w-3 text-[#E8D4DA]" aria-hidden="true" />
                          )}
                          {status.badgeText}
                        </span>
                      </div>

                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-linen">
                        <ParallaxFrame
                          className="h-full w-full"
                          travelPercent={5}
                          reverse={index % 2 === 1}
                          zoomFrom={1.11}
                          zoomTo={1.08}
                        >
                          <ResponsiveImage
                            src={eventItem.image}
                            alt={eventItem.imageAlt}
                            sizes="(max-width: 639px) 92vw, (max-width: 1279px) 45vw, 24vw"
                            className={`h-full w-full origin-top object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                              status.isPast ? 'saturate-[0.88]' : ''
                            }`}
                          />
                        </ParallaxFrame>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A0B0F]/45 via-transparent to-transparent"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-4 sm:p-4.5">
                        <div>
                          <p className="font-body text-[11px] font-semibold tracking-[0.12em] text-accent uppercase">
                            {eventItem.format}
                          </p>
                          <h3 className="mt-1.5 font-display text-[21px] leading-[1.12] font-bold text-ink transition-colors group-hover:text-accent sm:text-[23px]">
                            {eventItem.title}
                          </h3>
                          <p className="mt-2 font-body text-[13px] leading-relaxed font-medium text-ink-muted">
                            {eventItem.description}
                          </p>
                        </div>

                        <div className="mt-3.5 flex items-center justify-between border-t border-[var(--border)] pt-3">
                          <span className="font-body text-xs font-semibold text-ink">
                            {eventItem.speaker}
                          </span>
                          <span className="inline-flex items-center gap-1 font-body text-[11px] font-semibold tracking-[0.06em] text-accent uppercase">
                            <span>{isSelected ? 'Скрыть' : 'Подробнее'}</span>
                            {isSelected ? (
                              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Мобильное и планшетное раскрытие прямо под выбранной карточкой */}
                    <AnimatePresence initial={false}>
                      {isSelected && (
                        <motion.div
                          id={`poster-inline-detail-${eventItem.id}`}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, height: 0 }
                          }
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          className="shrink-0 overflow-hidden xl:hidden"
                        >
                          <div className="pt-2.5 pb-1">
                            <div className="rounded-2xl border border-accent/30 bg-card p-4 shadow-[0_12px_28px_rgba(117,8,32,0.08)]">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-sm bg-accent/10 px-2.5 py-1 font-body text-[11px] font-medium text-accent">
                                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                                  {eventItem.date}
                                  {formattedTime ? ` · ${formattedTime}` : ''}
                                </span>
                                <span className="font-body text-[11px] font-medium text-ink-muted">
                                  {status.badgeText}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelectedEventId(null)}
                                aria-label="Закрыть подробности события"
                                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-ink-muted hover:text-ink"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <p className="mt-2.5 font-body text-sm leading-relaxed text-ink">
                              {status.detailNote}
                            </p>

                            <div className="mt-4">
                              <SheenButton
                                variant="dark"
                                size="sm"
                                onClick={() =>
                                  handleJoin(`poster_inline_${eventItem.id}`)
                                }
                                className="w-full"
                              >
                                  {status.ctaLabel}
                                </SheenButton>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Десктопная (xl+) строка деталей под 4-колоночной сеткой */}
            <AnimatePresence>
              {selectedEntry && (
                <motion.div
                  key={selectedEntry.eventItem.id}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 8 }
                  }
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-5 hidden rounded-2xl border border-accent/25 bg-card p-6 shadow-[0_16px_40px_rgba(117,8,32,0.08)] xl:block"
                >
                  <div className="flex items-center justify-between gap-6">
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 font-body text-[11px] font-medium text-accent">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          {selectedEntry.eventItem.date}
                          {formatEventTime(selectedEntry.eventItem) && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {formatEventTime(selectedEntry.eventItem)}
                            </span>
                          )}
                        </span>
                        <span className="font-body text-[11px] font-medium tracking-[0.12em] text-ink uppercase">
                          {selectedEntry.status.badgeText}
                        </span>
                        <span className="font-body text-xs text-ink-muted">
                          Спикер: {selectedEntry.eventItem.speaker}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-3xl font-bold text-ink">
                        {selectedEntry.eventItem.title}
                      </h3>
                      <p className="mt-2 font-body text-sm leading-relaxed font-medium text-ink-muted">
                        {selectedEntry.eventItem.description}{' '}
                        {selectedEntry.status.detailNote}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <SheenButton
                        variant="dark"
                        size="sm"
                        onClick={() =>
                          handleJoin(`poster_detail_${selectedEntry.eventItem.id}`)
                        }
                      >
                        {selectedEntry.status.ctaLabel}
                      </SheenButton>
                      <button
                        type="button"
                        onClick={() => setSelectedEventId(null)}
                        aria-label="Закрыть подробности события"
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-ink-muted transition-colors hover:border-ink/30 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
