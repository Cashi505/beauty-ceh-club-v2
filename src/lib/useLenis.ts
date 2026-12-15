import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

let activeLenis: Lenis | null = null;

function resolveTargetElement(target: string): HTMLElement | null {
  if (typeof document === 'undefined' || !target) return null;
  const trimmed = target.trim();
  if (!trimmed || trimmed === 'top' || trimmed === '#top') return null;

  if (trimmed.startsWith('#') || trimmed.startsWith('.')) {
    return document.querySelector<HTMLElement>(trimmed);
  }

  return document.getElementById(trimmed) ?? document.querySelector<HTMLElement>(trimmed);
}

/**
 * Плавный переход к секции по ID, селектору или ключевому слову "top".
 * Использует Lenis при активном скролле и нативный fallback при prefers-reduced-motion.
 */
export function scrollToTarget(target: string, offset = -72): void {
  if (typeof window === 'undefined') return;

  const trimmed = target.trim();
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (trimmed === 'top' || trimmed === '#top') {
    if (activeLenis && !prefersReduced) {
      activeLenis.scrollTo(0, { duration: 1.05 });
      return;
    }
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
    return;
  }

  const element = resolveTargetElement(trimmed);
  if (!element) return;

  if (activeLenis && !prefersReduced) {
    activeLenis.scrollTo(element, {
      offset,
      duration: 1.1,
    });
    return;
  }

  const top = element.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({
    top: Math.max(0, top),
    behavior: prefersReduced ? 'auto' : 'smooth',
  });
}

export const scrollToSection = scrollToTarget;

/**
 * Инициализирует Lenis на requestAnimationFrame.
 * Отключается при prefers-reduced-motion: reduce и ставится на паузу при открытии модалок.
 */
export function useLenis(isModalOpen: boolean): void {
  const lenisRef = useRef<Lenis | null>(null);
  const isModalOpenRef = useRef(isModalOpen);
  isModalOpenRef.current = isModalOpen;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId: number | null = null;

    const teardown = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        if (activeLenis === lenisRef.current) {
          activeLenis = null;
        }
        lenisRef.current = null;
      }
    };

    const setup = () => {
      if (mediaQuery.matches) {
        teardown();
        return;
      }

      if (lenisRef.current) return;

      const instance = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });

      lenisRef.current = instance;
      activeLenis = instance;

      if (isModalOpenRef.current) {
        instance.stop();
      }

      const raf = (time: number) => {
        instance.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };

      rafId = window.requestAnimationFrame(raf);
    };

    setup();

    const handlePreferenceChange = () => {
      setup();
    };

    mediaQuery.addEventListener('change', handlePreferenceChange);

    return () => {
      mediaQuery.removeEventListener('change', handlePreferenceChange);
      teardown();
    };
  }, []);

  useEffect(() => {
    const instance = lenisRef.current;
    if (!instance) return;

    if (isModalOpen) {
      instance.stop();
    } else {
      instance.start();
    }
  }, [isModalOpen]);
}
