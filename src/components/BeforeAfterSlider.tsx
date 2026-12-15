import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clubData, type BeforeAfterTechnique } from '../data/clubData';
import { trackEvent } from '../lib/analytics';
import { ResponsiveImage } from './ResponsiveImage';

export interface BeforeAfterSliderProps {
  className?: string;
  /** Внешнее управление активной техникой */
  activeTechniqueId?: string;
  onTechniqueSelect?: (technique: BeforeAfterTechnique) => void;
  /** Внешнее управление позицией разделителя в процентах (0 = только ПОСЛЕ, 100 = только ДО) */
  position?: number;
  onPositionChange?: (position: number) => void;
  /** Показывать ли чипы техник под слайдером (по умолчанию true) */
  showTechniqueChips?: boolean;
}

const TECHNIQUE_SPLIT_TARGETS: Record<string, number> = {
  skin: 30,
  liner: 26,
  lips: 22,
};

function clampPercent(value: number): number {
  return Math.min(96, Math.max(4, Math.round(value * 10) / 10));
}

export function getTechniqueTargetPosition(techniqueId: string): number {
  return TECHNIQUE_SPLIT_TARGETS[techniqueId] ?? 30;
}

/**
 * Интерактивная шторка «ДО / ПОСЛЕ» с поддержкой мыши, касаний
 * (не мешает вертикальной прокрутке на телефоне) и клавиатуры.
 */
export function BeforeAfterSlider({
  className = '',
  activeTechniqueId: controlledTechniqueId,
  onTechniqueSelect,
  position: controlledPosition,
  onPositionChange,
  showTechniqueChips = true,
}: BeforeAfterSliderProps) {
  const { beforeAfter } = clubData;
  const techniques = beforeAfter.techniques;

  const [internalPosition, setInternalPosition] = useState<number>(38);
  const [internalTechniqueId, setInternalTechniqueId] = useState<string>(
    techniques[0]?.id ?? '',
  );
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const gestureRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    pointerType: string;
    lockedHorizontal: boolean;
    moved: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    pointerType: 'mouse',
    lockedHorizontal: false,
    moved: false,
  });

  const currentPosition = controlledPosition ?? internalPosition;
  const currentTechniqueId = controlledTechniqueId ?? internalTechniqueId;
  const activeTechnique =
    techniques.find((item) => item.id === currentTechniqueId) ?? techniques[0];

  const commitPosition = useCallback(
    (nextValue: number) => {
      const clamped = clampPercent(nextValue);
      if (controlledPosition === undefined) {
        setInternalPosition(clamped);
      }
      onPositionChange?.(clamped);
    },
    [controlledPosition, onPositionChange],
  );

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = ((clientX - rect.left) / rect.width) * 100;
      commitPosition(ratio);
    },
    [commitPosition],
  );

  const handleHandlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.stopPropagation();
    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      pointerType: event.pointerType,
      lockedHorizontal: true,
      moved: false,
    };
    containerRef.current?.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updateFromClientX(event.clientX);
    sliderRef.current?.focus({ preventScroll: true });
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      pointerType: event.pointerType,
      lockedHorizontal: event.pointerType === 'mouse',
      moved: false,
    };

    if (event.pointerType === 'mouse') {
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDragging(true);
      updateFromClientX(event.clientX);
      sliderRef.current?.focus({ preventScroll: true });
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (gesture.pointerId !== event.pointerId) return;

    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      gesture.moved = true;
    }

    if (!gesture.lockedHorizontal) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        gesture.lockedHorizontal = true;
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        setIsDragging(true);
      } else if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        gesture.pointerId = null;
        return;
      } else {
        return;
      }
    }

    updateFromClientX(event.clientX);
  };

  const stopDragging = (event: PointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (gesture.pointerId !== event.pointerId) return;

    // Если это был короткий тап по фото на телефоне — мягко переместим шторку
    if (!gesture.moved && gesture.pointerType !== 'mouse') {
      updateFromClientX(event.clientX);
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    gestureRef.current.pointerId = null;
    gestureRef.current.lockedHorizontal = false;
    setIsDragging(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 5;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      commitPosition(currentPosition - step);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      commitPosition(currentPosition + step);
    } else if (event.key === 'Home') {
      event.preventDefault();
      commitPosition(4);
    } else if (event.key === 'End') {
      event.preventDefault();
      commitPosition(96);
    }
  };

  const handleTechniqueClick = (technique: BeforeAfterTechnique) => {
    if (controlledTechniqueId === undefined) {
      setInternalTechniqueId(technique.id);
    }
    commitPosition(getTechniqueTargetPosition(technique.id));
    onTechniqueSelect?.(technique);
    trackEvent('before_after_technique_select', { technique: technique.id });
  };

  useEffect(() => {
    if (!isDragging) return;
    const handleWindowBlur = () => {
      gestureRef.current.pointerId = null;
      gestureRef.current.lockedHorizontal = false;
      setIsDragging(false);
    };
    window.addEventListener('blur', handleWindowBlur);
    return () => window.removeEventListener('blur', handleWindowBlur);
  }, [isDragging]);

  const afterRevealPercent = Math.round(100 - currentPosition);
  const hotspotVisible =
    activeTechnique && activeTechnique.hotspot.x > currentPosition + 4;

  return (
    <div className={`w-full ${className}`.trim()}>
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-linen)] shadow-[0_14px_38px_rgba(117,8,32,0.1)] select-none touch-pan-y cursor-ew-resize"
      >
        {/* Базовый слой: ПОСЛЕ */}
        <ResponsiveImage
          src={beforeAfter.afterImage}
          alt={beforeAfter.afterAlt}
          draggable={false}
          sizes="(max-width: 639px) 92vw, 540px"
          className="absolute inset-0 h-full w-full object-cover object-[50%_18%]"
        />

        {/* Перекрывающий слой: ДО */}
        <div
          className={`absolute inset-0 overflow-hidden ${
            isDragging
              ? ''
              : 'transition-[clip-path] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]'
          }`}
          style={{
            clipPath: `inset(0 ${100 - currentPosition}% 0 0)`,
          }}
        >
          <ResponsiveImage
            src={beforeAfter.beforeImage}
            alt={beforeAfter.beforeAlt}
            draggable={false}
            sizes="(max-width: 639px) 92vw, 540px"
            className="absolute inset-0 h-full w-full object-cover object-[50%_18%]"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1A0B0F]/55 via-[#1A0B0F]/15 to-transparent"
        />

        {/* Аккуратная метка активной техники на слое ПОСЛЕ */}
        {activeTechnique && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 transition-all duration-450 ${
              hotspotVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            style={{
              left: `${activeTechnique.hotspot.x}%`,
              top: `${activeTechnique.hotspot.y}%`,
            }}
          >
            <div className="relative flex items-center justify-center">
              <span className="absolute inline-flex h-6 w-6 animate-ping rounded-full border border-white/80 bg-white/20" />
              <span className="relative h-3.5 w-3.5 rounded-full border-2 border-white bg-[var(--accent)] shadow-[0_2px_10px_rgba(26,11,15,0.55)]" />
              <span
                className={`absolute top-1/2 max-w-[140px] -translate-y-1/2 rounded-lg border border-white/20 bg-[#1A0B0F]/85 px-2.5 py-1 font-body text-[10px] leading-tight font-medium tracking-[0.03em] text-white shadow-md backdrop-blur-md sm:max-w-none sm:whitespace-nowrap ${
                  activeTechnique.hotspot.x > 56
                    ? 'right-5 text-right'
                    : 'left-5 text-left'
                }`}
              >
                {activeTechnique.label}
              </span>
            </div>
          </div>
        )}

        {/* Вертикальный разделитель и ручка перетаскивания */}
        <div
          ref={sliderRef}
          role="slider"
          tabIndex={0}
          aria-label="Сравнение До и После"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(currentPosition)}
          aria-valuetext={`Показано ${afterRevealPercent} процентов финального образа`}
          onKeyDown={handleKeyDown}
          style={{ left: `${currentPosition}%` }}
          className={`absolute inset-y-0 z-20 -translate-x-1/2 focus-visible:outline-none ${
            isDragging
              ? ''
              : 'transition-[left] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]'
          }`}
        >
          <div className="mx-auto h-full w-[1.5px] bg-[var(--champagne)] shadow-[0_0_12px_rgba(26,11,15,0.45)]" />

          <div
            onPointerDown={handleHandlePointerDown}
            className="touch-none absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--champagne)]/90 bg-[var(--bg-card)]/95 text-[var(--ink)] shadow-[0_8px_24px_rgba(26,11,15,0.22)] backdrop-blur-md transition-transform duration-200 group-hover:scale-105 group-focus-within:ring-2 group-focus-within:ring-[var(--accent)]"
          >
            <ChevronLeft className="h-3.5 w-3.5 -mr-0.5" strokeWidth={1.75} />
            <ChevronRight className="h-3.5 w-3.5 -ml-0.5" strokeWidth={1.75} />
          </div>
        </div>

        {/* Метки ДО / ПОСЛЕ */}
        <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 z-10 flex items-center justify-between">
          <span className="rounded-full border border-white/25 bg-[#1A0B0F]/68 px-3 py-1 text-[10px] font-medium tracking-[0.18em] text-white uppercase backdrop-blur-md">
            {beforeAfter.beforeLabel}
          </span>
          <span className="rounded-full border border-[var(--champagne)]/40 bg-[#1A0B0F]/68 px-3 py-1 text-[10px] font-medium tracking-[0.18em] text-white uppercase backdrop-blur-md">
            {beforeAfter.afterLabel}
          </span>
        </div>
      </div>

      {showTechniqueChips && (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            {techniques.map((technique) => {
              const isSelected = technique.id === activeTechnique?.id;
              return (
                <button
                  key={technique.id}
                  type="button"
                  onClick={() => handleTechniqueClick(technique)}
                  aria-pressed={isSelected}
                  className={`rounded-sm border px-4 py-2 text-xs font-medium tracking-[0.04em] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--bg-card)]'
                      : 'border-[var(--ink)]/20 bg-[var(--bg-card)] text-[var(--ink)] hover:border-[var(--ink)]/45'
                  }`}
                >
                  {technique.label}
                </button>
              );
            })}
          </div>

          {activeTechnique && (
            <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
              {activeTechnique.detail}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
