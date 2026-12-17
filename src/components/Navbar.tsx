import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { clubData } from '../data/clubData';
import { scrollToTarget } from '../lib/useLenis';
import { trackEvent } from '../lib/analytics';
import { SheenButton } from './motion/SheenButton';

export interface NavbarProps {
  onJoinClick: () => void;
  onMobileMenuChange?: (isOpen: boolean) => void;
}

interface NavLinkItem {
  label: string;
  href: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { label: 'О клубе', href: '#directions' },
  { label: 'Афиша', href: '#poster' },
  { label: 'Библиотека', href: '#library' },
  { label: 'Отзывы', href: '#reviews' },
  { label: 'Тарифы', href: '#pricing' },
];

export function Navbar({ onJoinClick, onMobileMenuChange }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
      if (window.scrollY < 160) {
        setActiveSection('');
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((item) => item.href.replace('#', ''));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleRatios.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0,
          );
        }

        let bestId = '';
        let bestRatio = 0;
        for (const id of sectionIds) {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestId) {
          setActiveSection(`#${bestId}`);
        }
      },
      {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    onMobileMenuChange?.(mobileOpen);
  }, [mobileOpen, onMobileMenuChange]);

  useEffect(() => {
    return () => {
      onMobileMenuChange?.(false);
    };
  }, [onMobileMenuChange]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    trackEvent('nav_link_click', { target: href });
    scrollToTarget(href);
  };

  const handleLogoClick = () => {
    setMobileOpen(false);
    scrollToTarget('top');
  };

  const handleJoin = () => {
    setMobileOpen(false);
    trackEvent('navbar_join_click');
    onJoinClick();
  };

  const showMobileBarChrome = isScrolled || mobileOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        showMobileBarChrome
          ? 'border-b border-[var(--border)] bg-card/95 py-2.5 shadow-[0_6px_24px_rgba(26,11,15,0.05)] backdrop-blur-md lg:py-3.5'
          : 'border-b border-transparent bg-transparent py-3.5 lg:border-[var(--border)]/60 lg:bg-milk/88 lg:py-4 lg:backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10 xl:px-12">
        <button
          type="button"
          onClick={handleLogoClick}
          className={`group inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-left transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] ${
            showMobileBarChrome
              ? 'opacity-100'
              : 'pointer-events-none opacity-0 lg:pointer-events-auto lg:opacity-100'
          }`}
          aria-label="Вернуться в начало страницы BEAUTY ЦЕХ CLUB"
        >
          <span className="font-display text-[17px] font-semibold tracking-[0.06em] whitespace-nowrap text-ink uppercase transition-colors group-hover:text-accent sm:text-xl">
            BEAUTY ЦЕХ{' '}
            <span className="text-accent">CLUB</span>
          </span>
        </button>

        <nav
          aria-label="Основная навигация"
          className="hidden items-center gap-5 lg:flex xl:gap-8"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  handleNavClick(item.href);
                }}
                className={`relative py-2 font-body text-xs font-semibold tracking-[0.11em] whitespace-nowrap uppercase transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] ${
                  isActive ? 'text-accent' : 'text-ink/85'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0.5 mx-auto h-[1.5px] w-4 rounded-full bg-accent transition-opacity duration-300 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden lg:block">
            <SheenButton
              variant="primary"
              size="sm"
              onClick={handleJoin}
              className="px-5 whitespace-nowrap xl:px-6"
            >
              {clubData.brand.ctaPrimary}
            </SheenButton>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Закрыть меню навигации' : 'Открыть меню навигации'}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/25 bg-card/95 text-ink shadow-[0_6px_18px_rgba(26,11,15,0.06)] transition-colors hover:border-accent/50 hover:text-accent lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" strokeWidth={1.75} /> : <Menu className="h-4.5 w-4.5" strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {isScrolled && !mobileOpen && (
        <motion.div
          aria-hidden="true"
          style={{
            scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress,
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--accent)]/85"
        />
      )}

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-[var(--border)] bg-card/98 backdrop-blur-md lg:hidden"
          >
            <nav
              aria-label="Мобильное меню"
              className="mx-auto flex max-w-[1440px] flex-col gap-1 px-5 py-5 sm:px-8"
            >
              {NAV_LINKS.map((item) => {
                const isActive = activeSection === item.href;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      handleNavClick(item.href);
                    }}
                    className={`min-h-[44px] border-b border-[var(--border)] py-3 font-display text-2xl font-medium tracking-[0.02em] transition-colors hover:text-accent ${
                      isActive ? 'text-accent' : 'text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}

              <div className="pt-4">
                <SheenButton
                  variant="primary"
                  size="md"
                  onClick={handleJoin}
                  className="w-full"
                >
                  {clubData.brand.ctaPrimary}
                </SheenButton>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
