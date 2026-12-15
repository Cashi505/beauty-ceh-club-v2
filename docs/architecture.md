# Архитектура BEAUTY ЦЕХ CLUB

Короткая карта проекта: как устроен поток данных, плавный скролл, модальные окна и визуальные ограничения.

## Поток данных и аналитика

1. **Единый источник контента (`src/data/clubData.ts`):**
   - Типизированный объект `clubData: ClubData` хранит все тексты, 6 направлений (`directions`), 4 события афиши (`posterEvents`), 5 уроков (`lessons`), разбор До/После (`beforeAfter`), блок комьюнити (`community`), профиль основателя (`founder`), 5 отзывов (`reviews`), 2 тарифа (`tariffs`), 5 вопросов (`faq`), ссылки Telegram (`telegram`) и ID счётчиков (`analytics`).
2. **Секции лендинга (`src/App.tsx` и `src/components/*Section.tsx`):**
   - `App` рендерит 8 основных секций (`HeroSection`, `DirectionsSection`, `PosterSection`, `LibrarySection`, `CommunitySection`, `FounderSection`, `ReviewsSection`, `PricingFaqSection`), а также `Navbar`, `Footer` и `MobileStickyCta`.
   - Секции напрямую читают поля из `clubData` и пробрасывают выбранный тариф (`1m` / `3m`) или открытие модалки в `App` через `onJoinClick`.
3. **Модальные окна (3 модалки):**
   - `JoinClubModal` (управляется из `App` через `isJoinModalOpen` и `initialTariffId`): переключение тарифа `1m`/`3m`, переход по `paymentUrl` или в `@beautyvorobey_bot`, либо локальная форма заявки на карту/СБП.
   - Детальная модалка урока внутри `LibrarySection` (сообщает состояние в `App` через `onModalOpenChange`).
   - Видео-модалка отзыва внутри `ReviewsSection` (сообщает состояние в `App` через `onModalOpenChange`).
4. **Аналитика (`src/lib/analytics.ts`):**
   - `App` при монтировании вызывает `initAnalytics(clubData.analytics)`.
   - Секции и модалки вызывают `trackEvent(eventName, params)` (например, `open_join_modal`, `modal_tariff_switch`).
   - Пока `yandexMetrikaId` и `gaMeasurementId` в `clubData.ts` пустые, обе функции работают как безопасный no-op без сетевых запросов.

## Управление скроллом (`src/lib/useLenis.ts`)

- `useLenis(isAnyModalOpen)` в `App.tsx` инициализирует `Lenis` на `requestAnimationFrame` и отключается при `prefers-reduced-motion: reduce`.
- Экспортируется `scrollToTarget(target, offset?)` (алиас `scrollToSection`) для плавного перехода к секциям по ID/селектору или к началу страницы (`top`) с нативным fallback.
- Состояние `isAnyModalOpen` объединяет все 3 модалки: `isJoinModalOpen || isLessonModalOpen || isVideoModalOpen`. Когда любая из них открыта, `useLenis` вызывает `instance.stop()`, а при закрытии возвращает `instance.start()`. Также `isAnyModalOpen` скрывает `MobileStickyCta`.

## Типографика, копирайтинг и анимации

- **Шрифты и токены (`index.html`, `src/index.css`):** `Cormorant Garamond` (`--font-display`) для заголовков и `Manrope` (`--font-body`) для основного текста; палитра на CSS-токенах (`--bg-milk: #F7F4EF`, `--bg-linen: #EDE8E0`, `--bg-card: #FCFBF9`, `--ink: #161413`, `--accent: #7D1935`, `--champagne: #DFC7B2`).
- **Копирайтинг:** в текстах и UI запрещены длинные тире (`U+2014`) и слово «пожалуйста»; для разделения используются дефис `-`, двоеточие `:` или запятая.
- **Портреты:** на портретных фотографиях используются `object-top` или `object-[50%_18%]`, чтобы не обрезать лица и головы на разных соотношениях сторон.
- **Появление контента (`src/components/motion/MaskReveal.tsx`):** построено на внешнем контейнере с `overflow-hidden` и `useInView` без `clipPath`, чтобы не ломать отрисовку и не клиппить выносные элементы шрифта (`py-1 -my-1`). При `prefers-reduced-motion: reduce` анимация отключается.
