import type { AnalyticsConfig } from '../data/clubData';

export type AnalyticsEventParams = Record<string, string | number | boolean | undefined>;

type YandexMetrikaFn = ((
  counterId: number,
  method: string,
  ...args: unknown[]
) => void) & {
  a?: unknown[];
  l?: number;
};

declare global {
  interface Window {
    ym?: YandexMetrikaFn;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let activeConfig: AnalyticsConfig = {
  yandexMetrikaId: '',
  gaMeasurementId: '',
};

let isYmInitialized = false;
let isGaInitialized = false;

function injectScript(src: string, id: string): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(id)) return;

  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/**
 * Безопасная инициализация Яндекс Метрики и Google Analytics 4.
 * Если ID счётчиков пустые, функция ничего не загружает и не создаёт сетевых запросов.
 */
export function initAnalytics(config: AnalyticsConfig): void {
  if (typeof window === 'undefined') return;

  const ymId = config.yandexMetrikaId.trim();
  const gaId = config.gaMeasurementId.trim();

  activeConfig = {
    yandexMetrikaId: ymId,
    gaMeasurementId: gaId,
  };

  if (ymId && !isYmInitialized) {
    const numericId = Number(ymId);
    if (Number.isFinite(numericId) && numericId > 0) {
      if (!window.ym) {
        const ymProxy: YandexMetrikaFn = (...args: unknown[]) => {
          (ymProxy.a = ymProxy.a || []).push(args);
        };
        ymProxy.l = Date.now();
        window.ym = ymProxy;
      }

      injectScript('https://mc.yandex.ru/metrika/tag.js', 'beauty-ceh-ym-script');

      try {
        window.ym(numericId, 'init', {
          clickmap: true,
          trackLinks: true,
          accurateTrackBounce: true,
          webvisor: true,
        });
        isYmInitialized = true;
      } catch {
        // Игнорируем сбои при блокировке трекеров на стороне браузера
      }
    }
  }

  if (gaId && !isGaInitialized) {
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) {
      window.gtag = (...args: unknown[]) => {
        window.dataLayer?.push(args);
      };
    }

    injectScript(
      `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`,
      'beauty-ceh-ga-script',
    );

    try {
      window.gtag('js', new Date());
      window.gtag('config', gaId);
      isGaInitialized = true;
    } catch {
      // Игнорируем сбои при блокировке трекеров на стороне браузера
    }
  }
}

/**
 * Отправляет событие в активные счётчики Яндекс Метрики и GA4.
 * При отсутствии настроенных ID работает как безопасный no-op.
 */
export function trackEvent(
  eventName: string,
  params?: AnalyticsEventParams,
): void {
  if (typeof window === 'undefined' || !eventName) return;

  const ymId = Number(activeConfig.yandexMetrikaId);
  if (isYmInitialized && Number.isFinite(ymId) && ymId > 0 && window.ym) {
    try {
      window.ym(ymId, 'reachGoal', eventName, params);
    } catch {
      // Безопасный fallback
    }
  }

  if (isGaInitialized && activeConfig.gaMeasurementId && window.gtag) {
    try {
      window.gtag('event', eventName, params ?? {});
    } catch {
      // Безопасный fallback
    }
  }
}
