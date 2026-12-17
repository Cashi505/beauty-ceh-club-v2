import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { clubData } from '../data/clubData';
import { trackEvent } from '../lib/analytics';
import { scrollToTarget } from '../lib/useLenis';
import { MaskReveal } from './motion/MaskReveal';
import { SheenButton } from './motion/SheenButton';

export interface FooterProps {
  onJoinClick?: () => void;
}

const FOOTER_NAV_LINKS = [
  { label: 'Направления', target: '#directions' },
  { label: 'Афиша', target: '#poster' },
  { label: 'Библиотека', target: '#library' },
  { label: 'Отзывы', target: '#reviews' },
  { label: 'Тарифы', target: '#pricing' },
];

export function Footer({ onJoinClick }: FooterProps) {
  const { footer, telegram } = clubData;
  const footerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });
  const watermarkX = useTransform(scrollYProgress, [0, 1], ['-8%', '0%']);

  const handleNavClick = (target: string) => {
    trackEvent('footer_nav_click', { target });
    scrollToTarget(target);
  };

  const handleClosingCta = () => {
    trackEvent('footer_join_click');
    if (onJoinClick) {
      onJoinClick();
      return;
    }
    scrollToTarget('#pricing');
  };

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden border-t border-white/10 bg-gradient-to-b from-[#23060E] to-[#130307] pt-14 pb-20 text-white sm:pt-20 sm:pb-12 lg:pb-12"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 xl:px-12">
        {/* Финальный редакционный призыв */}
        <div className="flex flex-col items-center gap-6 border-b border-white/12 pb-10 text-center lg:flex-row lg:items-end lg:gap-14 lg:pb-14 lg:text-left">
          <div className="max-w-2xl">
            <MaskReveal distance={20} duration={0.68}>
              <h2 className="font-display text-[clamp(1.7rem,4.8vw,3.35rem)] leading-[1.02] font-bold tracking-[-0.015em] text-white uppercase">
                {footer.closingTitle}
              </h2>
            </MaskReveal>

            <MaskReveal delay={0.12} distance={16} duration={0.65}>
              <p className="mx-auto mt-3.5 max-w-xl font-body text-sm leading-relaxed font-medium text-white/84 sm:text-base lg:mx-0">
                {footer.closingSubtitle}
              </p>
            </MaskReveal>
          </div>

          <div className="flex w-full shrink-0 justify-center sm:w-auto lg:pb-1">
            <SheenButton
              variant="primary"
              size="lg"
              onClick={handleClosingCta}
              className="w-full whitespace-nowrap sm:w-auto"
            >
              {footer.closingCta}
            </SheenButton>
          </div>
        </div>

        {/* Навигация и контакты Telegram */}
        <div className="grid grid-cols-1 gap-8 py-10 text-center sm:grid-cols-2 sm:text-left lg:grid-cols-12">
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => scrollToTarget('top')}
              className="cursor-pointer text-center font-display text-2xl font-bold tracking-[0.04em] text-white transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8D4DA] sm:text-left"
            >
              BEAUTY ЦЕХ CLUB
            </button>
            <p className="mx-auto mt-2.5 max-w-xs font-body text-xs leading-relaxed text-white/74 sm:mx-0">
              {footer.legalNote}
            </p>
          </div>

          <div className="lg:col-span-4">
            <p className="font-body text-[11px] font-medium tracking-[0.18em] text-[#E8D4DA] uppercase">
              Разделы
            </p>
            <ul className="mt-3.5 flex flex-wrap justify-center gap-x-5 gap-y-2.5 sm:grid sm:grid-cols-2 sm:gap-x-6">
              {FOOTER_NAV_LINKS.map((item) => (
                <li key={item.target}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.target)}
                    className="cursor-pointer font-body text-sm text-white/84 transition-colors hover:text-[#E8D4DA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8D4DA]"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="font-body text-[11px] font-medium tracking-[0.18em] text-[#E8D4DA] uppercase">
              Telegram клуба
            </p>
            <ul className="mt-3.5 flex flex-col items-center space-y-2.5 sm:items-start">
              <li>
                <a
                  href={telegram.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('telegram_channel_click', { source: 'footer' })
                  }
                  className="inline-flex items-center gap-2 font-body text-sm text-white/88 transition-colors hover:text-[#E8D4DA]"
                >
                  <span>Канал: {telegram.channelHandle}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={telegram.botUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('telegram_bot_click', { source: 'footer' })
                  }
                  className="inline-flex items-center gap-2 font-body text-sm text-white/88 transition-colors hover:text-[#E8D4DA]"
                >
                  <span>Бот вступления: {telegram.botHandle}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={telegram.personalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('telegram_personal_click', { source: 'footer' })
                  }
                  className="inline-flex items-center gap-2 font-body text-sm text-white/88 transition-colors hover:text-[#E8D4DA]"
                >
                  <span>Лично Анне: {telegram.personalHandle}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Монументальный вотермарк + копирайт */}
        <div className="border-t border-white/10 pt-7">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none overflow-hidden text-center"
          >
            <motion.p
              style={{
                x: prefersReducedMotion ? 0 : watermarkX,
                willChange: prefersReducedMotion ? 'auto' : 'transform',
              }}
              className="font-display text-[clamp(1.35rem,7.2vw,7rem)] leading-[0.88] font-semibold tracking-[0.04em] whitespace-nowrap text-white/[0.08] uppercase"
            >
              BEAUTY ЦЕХ CLUB
            </motion.p>
          </div>

          <div className="mt-5 flex flex-col items-center justify-between gap-2.5 text-center font-body text-xs text-white/72 sm:flex-row sm:items-center sm:text-left">
            <p>© 2026 BEAUTY ЦЕХ CLUB</p>
            <p>Закрытый клуб визажистов и мастеров по причёскам</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
