import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Plus, Sparkles } from 'lucide-react';
import { clubData } from '../data/clubData';
import { trackEvent } from '../lib/analytics';
import { MaskReveal } from './motion/MaskReveal';
import { SheenButton } from './motion/SheenButton';

export interface PricingFaqSectionProps {
  onJoinClick: (tariffId: string) => void;
}

const ACCORDION_EASE = [0.22, 1, 0.36, 1] as const;

export function PricingFaqSection({ onJoinClick }: PricingFaqSectionProps) {
  const { tariffsSection, tariffs, faqSection, faq, telegram } = clubData;
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    faq[0]?.id ?? null,
  );
  const prefersReducedMotion = useReducedMotion();

  const handleToggleFaq = (id: string) => {
    setOpenFaqId((prev) => {
      const next = prev === id ? null : id;
      trackEvent('faq_toggle', { faq_id: id, open: next === id });
      return next;
    });
  };

  const handleSelectTariff = (tariffId: string) => {
    trackEvent('pricing_tariff_click', { tariffId });
    onJoinClick(tariffId);
  };

  return (
    <section
      id="pricing"
      className="relative border-t border-[var(--border)] bg-linen py-12 sm:py-18 lg:py-26"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-8 xl:gap-10">
          {/* Левая колонка: условия участия */}
          <div className="text-center lg:col-span-3 lg:text-left">
            <MaskReveal distance={14} duration={0.6}>
              <p className="mb-2.5 font-body text-[11.5px] font-bold tracking-[0.2em] text-accent uppercase sm:text-xs">
                09 // {tariffsSection.eyebrow}
              </p>
            </MaskReveal>

            <MaskReveal delay={0.06} distance={22} duration={0.75}>
              <h2 className="font-display text-[clamp(1.85rem,3.1vw,2.8rem)] leading-[1.02] font-bold tracking-[-0.015em] text-ink uppercase">
                {tariffsSection.title}
              </h2>
            </MaskReveal>

            <MaskReveal delay={0.12} distance={16} duration={0.65}>
              <p className="mx-auto mt-4 max-w-md font-body text-sm leading-relaxed font-medium text-ink lg:mx-0">
                {tariffsSection.subtitle}
              </p>
              <p className="mx-auto mt-2.5 max-w-md font-body text-xs leading-relaxed font-medium text-ink-muted lg:mx-0">
                {tariffsSection.note}
              </p>
            </MaskReveal>
          </div>

          {/* Центральная колонка: 2 выровненных тарифа */}
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:col-span-5">
            {tariffs.map((tariff) => {
              const isFeatured = Boolean(tariff.featured);

              if (isFeatured) {
                return (
                  <article
                    key={tariff.id}
                    className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-accent/40 bg-gradient-to-b from-[#2B0611] via-[#1D040B] to-[#140307] p-5 text-white shadow-[0_22px_52px_rgba(117,8,32,0.22)] sm:p-6"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full bg-[#9B1030]/35 blur-3xl"
                    />

                    <div className="relative z-10">
                      <div className="flex flex-col items-start justify-start gap-1.5 sm:min-h-[48px]">
                        <span className="font-body text-[11px] font-medium tracking-[0.14em] text-[#E8D4DA] uppercase">
                          {tariff.badge}
                        </span>
                        {tariff.savingsBadge && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-champagne px-2.5 py-0.5 font-body text-[11px] font-semibold whitespace-nowrap text-[#1A0B0F]">
                            <Sparkles
                              className="h-3 w-3 shrink-0 text-accent"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            {tariff.savingsBadge}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-display text-3xl leading-none font-bold tracking-tight text-white">
                        {tariff.name}
                      </h3>

                      <div className="mt-4 flex flex-col gap-1.5 border-b border-white/15 pb-4 sm:min-h-[82px]">
                        <span className="font-display text-[2.2rem] leading-none font-bold whitespace-nowrap text-white sm:text-[2.45rem]">
                          {tariff.price}
                        </span>
                        <span className="font-body text-xs font-medium text-[#E8D4DA]">
                          {tariff.periodLabel}
                          {tariff.perMonth
                            ? ` · ${tariff.perMonth.toLowerCase()}`
                            : ''}
                        </span>
                      </div>

                      <p className="mt-4 font-body text-xs leading-relaxed font-medium text-white/88 sm:min-h-[88px] sm:text-sm">
                        {tariff.description}
                      </p>

                      <ul className="mt-4 space-y-2">
                        {tariff.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-2.5 font-body text-xs leading-relaxed font-medium text-white/94 sm:text-[13px]"
                          >
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E8D4DA]"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="relative z-10 mt-6 pt-2">
                      <SheenButton
                        variant="primary"
                        size="md"
                        onClick={() => handleSelectTariff(tariff.id)}
                        className="w-full px-4 whitespace-nowrap"
                      >
                        {tariff.ctaLabel}
                      </SheenButton>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={tariff.id}
                  className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-card p-5 text-ink shadow-[0_12px_32px_rgba(26,11,15,0.05)] sm:p-6"
                >
                  <div>
                    <div className="flex flex-col items-start justify-start gap-1.5 sm:min-h-[48px]">
                      <span className="font-body text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">
                        {tariff.badge}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-display text-3xl leading-none font-bold tracking-tight text-ink">
                      {tariff.name}
                    </h3>

                    <div className="mt-4 flex flex-col gap-1.5 border-b border-[var(--border)] pb-4 sm:min-h-[82px]">
                      <span className="font-display text-[2.2rem] leading-none font-bold whitespace-nowrap text-ink sm:text-[2.45rem]">
                        {tariff.price}
                      </span>
                      <span className="font-body text-xs font-medium text-ink-muted">
                        {tariff.periodLabel}
                      </span>
                    </div>

                    <p className="mt-4 font-body text-xs leading-relaxed font-medium text-ink-muted sm:min-h-[88px] sm:text-sm">
                      {tariff.description}
                    </p>

                    <ul className="mt-4 space-y-2">
                      {tariff.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 font-body text-xs leading-relaxed font-medium text-ink sm:text-[13px]"
                        >
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSelectTariff(tariff.id)}
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full bg-ink px-6 py-3 font-body text-xs font-semibold tracking-[0.06em] text-card uppercase transition-colors duration-300 hover:bg-[#2F141B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:text-sm"
                    >
                      {tariff.ctaLabel}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Правая колонка: FAQ */}
          <div className="lg:col-span-4">
            <div className="mb-4 text-center lg:text-left">
              <p className="font-body text-[11.5px] font-bold tracking-[0.18em] text-accent uppercase sm:text-xs">
                {faqSection.eyebrow}
              </p>
              <h3 className="mt-1.5 font-display text-2xl leading-tight font-bold text-ink sm:text-3xl">
                {faqSection.title}
              </h3>
            </div>

            <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {faq.map((item) => {
                const isOpen = openFaqId === item.id;
                const panelId = `faq-panel-${item.id}`;
                const triggerId = `faq-trigger-${item.id}`;

                return (
                  <div key={item.id}>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => handleToggleFaq(item.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 py-3.5 text-left transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span className="font-body text-sm font-semibold leading-snug text-ink sm:text-[15px]">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-card text-ink transition-transform duration-300 ${
                          isOpen ? 'rotate-45 border-ink/30' : 'rotate-0'
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={triggerId}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { height: 0, opacity: 0 }
                          }
                          animate={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { height: 'auto', opacity: 1 }
                          }
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{ duration: 0.26, ease: ACCORDION_EASE }}
                          className="overflow-hidden"
                        >
                          <p className="pb-3.5 font-body text-[13px] leading-relaxed font-medium text-ink-muted sm:text-sm">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-center font-body text-xs leading-relaxed text-ink-muted lg:text-left">
              {faqSection.subtitle.includes(telegram.personalHandle) ? (
                <>
                  {faqSection.subtitle.split(telegram.personalHandle)[0]}
                  <a
                    href={telegram.personalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-ink underline decoration-[var(--border)] underline-offset-4 transition-colors hover:text-accent"
                  >
                    {telegram.personalHandle}
                  </a>
                  {faqSection.subtitle.split(telegram.personalHandle)[1]}
                </>
              ) : (
                <>
                  {faqSection.subtitle}{' '}
                  <a
                    href={telegram.personalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-ink underline decoration-[var(--border)] underline-offset-4 transition-colors hover:text-accent"
                  >
                    {telegram.personalHandle}
                  </a>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
