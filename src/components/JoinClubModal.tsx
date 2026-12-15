import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  CreditCard,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { clubData, type TariffPlan } from '../data/clubData';
import { trackEvent } from '../lib/analytics';
import { SheenButton } from './motion/SheenButton';

export interface JoinClubModalProps {
  isOpen: boolean;
  initialTariffId: string;
  onClose: () => void;
}

const MODAL_EASE = [0.22, 1, 0.36, 1] as const;

function normalizeTariffId(id: string): TariffPlan['id'] {
  return id === '1m' ? '1m' : '3m';
}

export function JoinClubModal({
  isOpen,
  initialTariffId,
  onClose,
}: JoinClubModalProps) {
  const { tariffs, telegram } = clubData;
  const prefersReducedMotion = useReducedMotion();

  const [selectedTariffId, setSelectedTariffId] = useState<TariffPlan['id']>(
    normalizeTariffId(initialTariffId),
  );

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const selectedTariff =
    tariffs.find((item) => item.id === selectedTariffId) ?? tariffs[1] ?? tariffs[0];

  useEffect(() => {
    if (!isOpen) return;
    setSelectedTariffId(normalizeTariffId(initialTariffId));
  }, [isOpen, initialTariffId]);

  useEffect(() => {
    if (!isOpen) return;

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
        onClose();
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
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  const handleTariffSwitch = (tariffId: TariffPlan['id']) => {
    setSelectedTariffId(tariffId);
    trackEvent('modal_tariff_switch', { tariffId });
  };

  const hasExternalPaymentUrl = selectedTariff.paymentUrl.trim().length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="join-club-modal-backdrop"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0B0F]/72 p-3.5 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="join-modal-title"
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
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[var(--border)] bg-card p-4 text-ink shadow-[0_24px_60px_rgba(26,11,15,0.28)] sm:p-6"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Закрыть окно вступления в клуб"
              className="absolute top-3.5 right-3.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-milk text-ink transition-colors hover:bg-linen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:top-4 sm:right-4 sm:h-10 sm:w-10"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>

            <p className="font-body text-[11.5px] font-bold tracking-[0.18em] text-accent uppercase">
              Доступ в BEAUTY ЦЕХ CLUB
            </p>
            <h2
              id="join-modal-title"
              className="mt-1 pr-10 font-display text-2xl leading-[1.06] font-bold text-ink sm:text-3xl"
            >
              Оформление участия
            </h2>

            {/* Компактный переключатель тарифов (в 2 колонки даже на телефоне) */}
            <div
              role="group"
              aria-label="Выбор тарифа"
              className="mt-3.5 grid grid-cols-2 gap-2.5 sm:mt-4"
            >
              {tariffs.map((plan) => {
                const isSelected = plan.id === selectedTariff.id;

                return (
                  <button
                    key={plan.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleTariffSwitch(plan.id)}
                    className={`flex cursor-pointer flex-col items-start justify-between rounded-2xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:p-3.5 ${
                      isSelected
                        ? 'border-accent bg-gradient-to-b from-[#2B0611] to-[#1A040A] text-white'
                        : 'border-[var(--border)] bg-milk/70 text-ink hover:border-accent/35'
                    }`}
                  >
                    <div className="flex w-full flex-wrap items-center justify-between gap-1">
                      <span className="font-body text-[11px] font-medium tracking-[0.1em] uppercase">
                        {plan.name}
                      </span>
                      {plan.savingsBadge && (
                        <span className="rounded-full bg-champagne px-2 py-0.5 font-body text-[10px] font-semibold whitespace-nowrap text-[#1A0B0F]">
                          {plan.savingsBadge}
                        </span>
                      )}
                    </div>
                    <div className="mt-2">
                      <span className="block font-display text-2xl leading-none font-bold whitespace-nowrap sm:text-3xl">
                        {plan.price}
                      </span>
                      <span
                        className={`mt-1 block font-body text-[11px] leading-snug ${
                          isSelected ? 'text-[#E8D4DA]' : 'text-ink-muted'
                        }`}
                      >
                        {plan.perMonth
                          ? `${plan.perMonth}`
                          : plan.periodLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-3 sm:mt-5 sm:space-y-3.5">
              {/* Если подключена прямая платёжная ссылка — показываем её первой */}
              {hasExternalPaymentUrl ? (
                <>
                  <div className="rounded-xl border border-accent/25 bg-milk/60 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CreditCard
                          className="h-4 w-4 text-accent"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <h3 className="font-body text-sm font-semibold text-ink">
                          Оплата картой РФ или по СБП
                        </h3>
                      </div>
                      <span className="font-body text-xs font-semibold whitespace-nowrap text-ink">
                        {selectedTariff.price}
                      </span>
                    </div>
                    <p className="mt-1.5 font-body text-xs leading-relaxed text-ink-muted">
                      После оплаты доступ к закрытому каналу и библиотеке
                      откроется автоматически.
                    </p>
                    <SheenButton
                      href={selectedTariff.paymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="primary"
                      size="md"
                      onClick={() =>
                        trackEvent('external_card_payment_click', {
                          tariffId: selectedTariff.id,
                        })
                      }
                      className="mt-3.5 w-full"
                    >
                      <span>Перейти к оплате</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </SheenButton>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-card p-4">
                    <div className="flex items-center gap-2">
                      <Send
                        className="h-4 w-4 text-accent"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <h3 className="font-body text-sm font-semibold text-ink">
                        Оплата через Telegram-бота
                      </h3>
                    </div>
                    <p className="mt-1 font-body text-xs leading-relaxed text-ink-muted">
                      Быстрое оформление подписки и автоматическая выдача доступа
                      в {telegram.botHandle}.
                    </p>
                    <a
                      href={telegram.botUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent('telegram_bot_click', {
                          source: 'join_modal',
                          tariffId: selectedTariff.id,
                        })
                      }
                      className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-ink/25 bg-milk px-5 py-2.5 font-body text-xs font-medium tracking-[0.06em] text-ink uppercase transition-colors hover:border-ink hover:bg-linen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span>Перейти в {telegram.botHandle}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </>
              ) : (
                /* Пока прямые ссылки оплаты подключаются — сразу даём рабочий путь через Telegram-бота */
                <>
                  <div className="rounded-xl border border-accent/25 bg-milk/60 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Send
                          className="h-4 w-4 text-accent"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <h3 className="font-body text-sm font-semibold text-ink">
                          Вступить через Telegram-бота
                        </h3>
                      </div>
                      <span className="font-body text-xs font-semibold whitespace-nowrap text-ink">
                        {selectedTariff.price}
                      </span>
                    </div>
                    <p className="mt-1.5 font-body text-xs leading-relaxed text-ink-muted">
                      Тариф «{selectedTariff.name}». Бот {telegram.botHandle}{' '}
                      примет оплату и сразу откроет доступ в закрытый канал и
                      чат клуба.
                    </p>
                    <SheenButton
                      href={telegram.botUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="primary"
                      size="md"
                      onClick={() =>
                        trackEvent('telegram_bot_click', {
                          source: 'join_modal_primary',
                          tariffId: selectedTariff.id,
                        })
                      }
                      className="mt-3.5 w-full"
                    >
                      <span>Перейти в {telegram.botHandle}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </SheenButton>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-milk/35 p-3.5 sm:p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CreditCard
                          className="h-4 w-4 text-ink-muted"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <h3 className="font-body text-xs font-semibold tracking-[0.04em] text-ink uppercase">
                          Прямая оплата картой РФ / СБП на сайте
                        </h3>
                      </div>
                      <span className="rounded-sm bg-linen px-2 py-0.5 font-body text-[10px] font-medium text-ink-muted">
                        Подключается
                      </span>
                    </div>
                    <p className="mt-1.5 font-body text-xs leading-relaxed text-ink-muted">
                      Кнопка прямой оплаты появится здесь после подключения
                      платёжных ссылок. Сейчас оплатить можно в боте или
                      написать Анне в{' '}
                      <a
                        href={telegram.personalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-ink underline decoration-[var(--border)] underline-offset-4 hover:text-accent"
                      >
                        {telegram.personalHandle}
                      </a>
                      .
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-center font-body text-[11px] text-ink-muted">
              <ShieldCheck
                className="h-3.5 w-3.5 shrink-0 text-accent"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span>Подписку можно отменить в любой момент внутри бота</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
