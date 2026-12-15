/**
 * ============================================================================
 * ЕДИНЫЙ КОНФИГ КЛУБА "BEAUTY ЦЕХ CLUB"
 * ============================================================================
 * Памятка для Анны и Александра (редактирование занимает 2 минуты):
 * 1. Афиша месяца: меняйте месяц в `posterSection.monthLabel` и массив `posterEvents`.
 * 2. Библиотека уроков: добавляйте или обновляйте карточки в `lessons`.
 * 3. Цены и ссылки на оплату: правьте `tariffs` (вставьте ссылку Prodamus / ЮKassa в `paymentUrl`).
 * 4. Отзывы: замените демо-карточки в `reviews` на реальные скриншоты и видео-превью.
 * 5. Аналитика: впишите ID счётчиков Яндекс Метрики и GA4 в `analytics`.
 *
 * ВАЖНО ПО КОПИРАЙТИНГУ:
 * В текстах не используются длинные тире и шаблонные вежливые вставки.
 * Для разделения используйте обычный дефис "-", двоеточие ":" или запятую ",".
 * ============================================================================
 */

export interface HeroHighlight {
  id: string;
  value: string;
  label: string;
}

export interface DirectionItem {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  tag: string;
}

export interface PosterEvent {
  id: string;
  date: string;
  /** Дата в формате ГГГГ-ММ-ДД для автоматического расчёта «прошёл / предстоит» */
  isoDate: string;
  /** Время начала эфира (например, "19:00"). Если пусто, на сайте не выдумывается */
  time?: string;
  /** Часовой пояс эфира (например, "МСК") */
  timezone?: string;
  /** Статус записи для прошедших событий */
  recordingStatus?: 'available' | 'processing' | 'none';
  title: string;
  speaker: string;
  description: string;
  image: string;
  imageAlt: string;
  format: string;
}

export interface ClubLesson {
  id: string;
  duration: string;
  title: string;
  category: string;
  image: string;
  imageAlt: string;
  /** Ссылка на короткое превью-видео урока (.mp4), если появится */
  videoUrl?: string;
  techniques: string[];
  description: string;
}

export interface BeforeAfterTechnique {
  id: string;
  label: string;
  detail: string;
  /** Позиция маркера на кадре в процентах (для визуального акцента) */
  hotspot: {
    x: number;
    y: number;
  };
}

export interface BeforeAfterConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  beforeLabel: string;
  afterLabel: string;
  beforeImage: string;
  afterImage: string;
  beforeAlt: string;
  afterAlt: string;
  techniques: BeforeAfterTechnique[];
}

export interface CommunityPillar {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface ClubInsideRitual {
  id: string;
  period: string;
  detail: string;
}

export interface CommunityConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  pillars: CommunityPillar[];
  collageImages: {
    src: string;
    alt: string;
  }[];
  /** Скриншот закрытого Telegram-канала / чата от Анны (опционально) */
  telegramPreviewImage?: string;
  telegramPreviewAlt?: string;
  /** Фото Анны в процессе обучения / разбора (опционально) */
  teachingImage?: string;
  teachingImageAlt?: string;
  insideCardTitle: string;
  insideRituals: ClubInsideRitual[];
}

export interface FounderMetric {
  id: string;
  value: string;
  label: string;
}

export interface FounderConfig {
  eyebrow: string;
  name: string;
  role: string;
  bio: string[];
  quote: string;
  studioImage: string;
  studioImageAlt: string;
  detailImage: string;
  detailImageAlt: string;
  /** Дополнительное фото Анны в процессе обучения (опционально) */
  teachingImage?: string;
  teachingImageAlt?: string;
  metrics: FounderMetric[];
}

export interface ReviewItem {
  id: string;
  type: 'text' | 'transformation' | 'video';
  author: string;
  role: string;
  city: string;
  quote: string;
  resultNote?: string;
  image?: string;
  imageAlt?: string;
  videoDuration?: string;
  /** Ссылка на видеоотзыв (.mp4), когда Анна пришлёт реальные кружочки/ролики */
  videoUrl?: string;
  /** Пропорция кадра: landscape (5:4) для широких коллажей До/После или portrait (по умолчанию) */
  imageAspect?: 'landscape' | 'portrait';
  /** Пометка для редактора: true означает демонстрационный макет до загрузки реального скрина/видео */
  isPlaceholder?: boolean;
}

export interface TariffPlan {
  id: '1m' | '3m';
  name: string;
  badge: string;
  price: string;
  periodLabel: string;
  perMonth?: string;
  savingsBadge?: string;
  description: string;
  features: string[];
  ctaLabel: string;
  featured?: boolean;
  /** Вставьте сюда готовую платёжную ссылку Prodamus или ЮKassa */
  paymentUrl: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface TelegramLinks {
  botUrl: string;
  botHandle: string;
  channelUrl: string;
  channelHandle: string;
  personalUrl: string;
  personalHandle: string;
}

export interface AnalyticsConfig {
  /** Например: "98765432". Пока пусто, счётчик не подключается */
  yandexMetrikaId: string;
  /** Например: "G-XXXXXXXXXX". Пока пусто, счётчик не подключается */
  gaMeasurementId: string;
}

export interface ClubData {
  brand: {
    title: string;
    watermark: string;
    subtitle: string;
    eyebrow: string;
    ctaPrimary: string;
    ctaSecondary: string;
    heroImage: string;
    heroImageAlt: string;
    heroFloatingImage: string;
    heroFloatingImageAlt: string;
    heroFloatingCaption: string;
    heroHighlights: HeroHighlight[];
    tickerItems: string[];
  };
  telegram: TelegramLinks;
  analytics: AnalyticsConfig;
  directionsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  directions: DirectionItem[];
  posterSection: {
    eyebrow: string;
    title: string;
    monthLabel: string;
    subtitle: string;
  };
  posterEvents: PosterEvent[];
  lessonsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  lessons: ClubLesson[];
  beforeAfter: BeforeAfterConfig;
  community: CommunityConfig;
  founder: FounderConfig;
  reviewsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    /** Переключите в false перед запуском, чтобы скрыть демо-отзывы без реальных файлов */
    showDemoReviews: boolean;
    demoNotice: string;
  };
  reviews: ReviewItem[];
  tariffsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    note: string;
  };
  tariffs: TariffPlan[];
  faqSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  faq: FaqItem[];
  footer: {
    closingEyebrow: string;
    closingTitle: string;
    closingSubtitle: string;
    closingCta: string;
    legalNote: string;
  };
}

export const clubData: ClubData = {
  brand: {
    title: 'BEAUTY ЦЕХ CLUB',
    watermark: 'BEAUTY ЦЕХ',
    eyebrow: 'Закрытое комьюнити Анны Воробей',
    subtitle:
      'Закрытый клуб визажистов и мастеров по причёскам. Обучайся. Вдохновляйся. Расти.',
    ctaPrimary: 'Вступить в клуб',
    ctaSecondary: 'Смотреть программу декабря',
    heroImage: '/images/hero-editorial.jpg',
    heroImageAlt: 'Анна Воробей, основательница BEAUTY ЦЕХ CLUB, в студии',
    heroFloatingImage: '/images/look-bridal-2.jpg',
    heroFloatingImageAlt: 'Вечерний коммерческий образ с сияющей кожей и гладким пучком',
    heroFloatingCaption: 'Декабрьский дроп: 4 эфира + база уроков',
    heroHighlights: [
      { id: 'lessons', value: '50+ уроков', label: 'в базе клуба' },
      { id: 'streams', value: '4 эфира', label: 'каждый месяц' },
      { id: 'reviews', value: 'Разборы работ', label: 'от Анны Воробей' },
      { id: 'price', value: 'от 967\u00A0₽/мес', label: 'за 3 месяца' },
    ],
    tickerItems: [
      'МАКИЯЖ',
      'ПРИЧЁСКИ',
      'ФОТО И СВЕТ',
      'ПРОДВИЖЕНИЕ',
      'НЕЙРОСЕТИ',
      'РАЗБОРЫ РАБОТ',
      'КОМЬЮНИТИ',
    ],
  },

  // --------------------------------------------------------------------------
  // ССЫЛКИ TELEGRAM
  // --------------------------------------------------------------------------
  telegram: {
    botUrl: 'https://t.me/beautyvorobey_bot',
    botHandle: '@beautyvorobey_bot',
    channelUrl: 'https://t.me/beauty_cex',
    channelHandle: '@beauty_cex',
    personalUrl: 'https://t.me/vorobey_anna',
    personalHandle: '@vorobey_anna',
  },

  // --------------------------------------------------------------------------
  // АНАЛИТИКА (Яндекс Метрика и GA4)
  // --------------------------------------------------------------------------
  analytics: {
    yandexMetrikaId: '',
    gaMeasurementId: '',
  },

  // --------------------------------------------------------------------------
  // 6 НАПРАВЛЕНИЙ КЛУБА
  // --------------------------------------------------------------------------
  directionsSection: {
    eyebrow: 'Система роста мастера',
    title: '6 НАПРАВЛЕНИЙ ВНУТРИ КЛУБА',
    subtitle:
      'От чистой коммерческой техники до съёмки портфолио, нейросетей и уверенного продвижения в блоге.',
  },
  directions: [
    {
      id: 'makeup',
      title: 'Макияж',
      description:
        'Вечерние, свадебные и коммерческие образы с пошаговым разбором текстур.',
      image: '/images/look-bronze-1.jpg',
      imageAlt: 'Бронзовый коммерческий макияж с сияющей кожей',
      tag: 'Техника',
    },
    {
      id: 'hair',
      title: 'Причёски',
      description:
        'Стойкие коммерческие укладки, гладкие пучки и трендовые текстуры.',
      image: '/images/look-bridal-1.jpg',
      imageAlt: 'Свадебная причёска с чистой архитектурой пучка',
      tag: 'Стайлинг',
    },
    {
      id: 'photo-light',
      title: 'Фото и свет',
      description:
        'Схемы студийного света, позинг и обработка без потери текстуры кожи.',
      image: '/images/backstage-light.jpg',
      imageAlt: 'Работа со студийным светом на бэкстейдже съёмки',
      tag: 'Портфолио',
    },
    {
      id: 'promotion',
      title: 'Продвижение',
      description:
        'Контент, личный бренд и воронки, которые приводят платёжеспособных клиентов.',
      image: '/images/look-smoky-1.jpg',
      imageAlt: 'Вечерний макияж smoky eyes для контента и портфолио',
      tag: 'Клиенты',
    },
    {
      id: 'ai-tools',
      title: 'Нейросети',
      description:
        'ИИ-инструменты для генерации концептов, сценариев Reels и визуала портфолио.',
      image: '/images/look-creative-1.jpg',
      imageAlt: 'Креативный бьюти-образ с актуальными цветовыми акцентами',
      tag: 'AI-инструменты',
    },
    {
      id: 'reviews-feedback',
      title: 'Разборы работ',
      description:
        'Персональная обратная связь от Анны Воробей и разбор деталей каждого образа.',
      image: '/images/look-creative-2.jpg',
      imageAlt: 'Детальный разбор креативного макияжа и ракурса',
      tag: 'Фидбек',
    },
  ],

  // --------------------------------------------------------------------------
  // АФИША МЕСЯЦА (обновляется каждый месяц за 1 минуту)
  // --------------------------------------------------------------------------
  posterSection: {
    eyebrow: 'Расписание месяца',
    title: 'ЧТО ТЕБЯ ЖДЁТ В ДЕКАБРЕ',
    monthLabel: 'Декабрь',
    subtitle:
      'Четыре живых эфира с записью в HD, разбором продуктов и ответами на вопросы участниц.',
  },
  posterEvents: [
    {
      id: 'dec-05',
      date: '5 декабря',
      isoDate: '2026-12-05',
      time: '',
      timezone: 'МСК',
      recordingStatus: 'available',
      title: 'Коммерческий макияж',
      speaker: 'Анна Воробей',
      description:
        'Сияющая кожа, кремовые текстуры и лифтинг-тушёвка для вечерних клиентов.',
      image: '/images/look-smoky-2.jpg',
      imageAlt: 'Коммерческий вечерний макияж для новогодних мероприятий',
      format: 'Прямой эфир + запись',
    },
    {
      id: 'dec-12',
      date: '12 декабря',
      isoDate: '2026-12-12',
      time: '',
      timezone: 'МСК',
      recordingStatus: 'available',
      title: 'Актуальные укладки',
      speaker: 'Анна Воробей',
      description:
        'Быстрые вечерние пучки и объёмные волны, которые держатся до утра.',
      image: '/images/look-bridal-2.jpg',
      imageAlt: 'Актуальная вечерняя укладка с чистым объёмом',
      format: 'Практический воркшоп',
    },
    {
      id: 'dec-19',
      date: '19 декабря',
      isoDate: '2026-12-19',
      time: '',
      timezone: 'МСК',
      recordingStatus: 'none',
      title: 'Съёмка работ и контент',
      speaker: 'Анна Воробей',
      description:
        'Свет в студии и дома, ракурсы портфолио и Reels, которые хочется сохранять.',
      image: '/images/backstage-light.jpg',
      imageAlt: 'Постановка студийного света и съёмка бьюти-контента',
      format: 'Разбор схем света',
    },
    {
      id: 'dec-26',
      date: '26 декабря',
      isoDate: '2026-12-26',
      time: '',
      timezone: 'МСК',
      recordingStatus: 'none',
      title: 'Разборы работ участниц',
      speaker: 'Анна Воробей',
      description:
        'Разбор ваших кейсов перед Новым годом и ответы на вопросы по чекам.',
      image: '/images/look-creative-3.jpg',
      imageAlt: 'Портфолио участницы для разбора в прямом эфире',
      format: 'Живая сессия Q&A',
    },
  ],

  // --------------------------------------------------------------------------
  // БИБЛИОТЕКА УРОКОВ (превью внутри клуба)
  // --------------------------------------------------------------------------
  lessonsSection: {
    eyebrow: 'Библиотека знаний',
    title: 'ЗАГЛЯНИ ВНУТРЬ КЛУБА',
    subtitle:
      'Более 50 структурированных уроков доступны сразу после вступления. Без воды, только прикладные техники.',
  },
  lessons: [
    {
      id: 'lesson-smoky',
      duration: '28:16',
      title: 'Вечерний Smoky & дорогая кожа',
      category: 'Макияж',
      image: '/images/look-smoky-1.jpg',
      imageAlt: 'Урок по вечернему smoky и сияющей коже',
      techniques: [
        'Стойкая подготовка кожи',
        'Глубокая дымка без грязи',
        'Глянцевый нюд',
      ],
      description:
        'Пошаговая архитектура насыщенного smoky eyes на кремовой подложке с живым влажным финишем кожи.',
    },
    {
      id: 'lesson-bridal',
      duration: '34:20',
      title: 'Свадебный образ и гладкий пучок',
      category: 'Макияж и причёски',
      image: '/images/look-bridal-1.jpg',
      imageAlt: 'Урок по свадебному макияжу и гладкому пучку',
      techniques: [
        'Чистая архитектура пучка',
        'Свечение кожи без жирного блеска',
        'Стойкость 16 часов',
      ],
      description:
        'Сборка полного свадебного образа за 90 минут: от баланса матовых и сияющих зон до идеального глянца укладки.',
    },
    {
      id: 'lesson-light',
      duration: '41:08',
      title: 'Студийный свет и съёмка на телефон',
      category: 'Фото и свет',
      image: '/images/founder-brush.jpg',
      imageAlt: 'Урок по настройке студийного света и съёмке на телефон',
      techniques: [
        'Схема с одним источником',
        'Настройка камеры без искажений',
        'Ретушь за 5 минут',
      ],
      description:
        'Как снимать сочные кадры портфолио сразу после работы с клиентом, сохраняя естественную текстуру кожи.',
    },
    {
      id: 'lesson-bronze',
      duration: '36:45',
      title: 'Бронзовый Glamour для портфолио',
      category: 'Макияж',
      image: '/images/look-bronze-2.jpg',
      imageAlt: 'Урок по бронзовому гламурному макияжу',
      techniques: [
        'Кремовое сияние тела и лица',
        'Работа со спарклами',
        'Ракурс и блик',
      ],
      description:
        'Эффектный коммерческий образ с дорогими переливами золота и бронзы, который мгновенно цепляет в ленте.',
    },
    {
      id: 'lesson-creative',
      duration: '22:10',
      title: 'Креативная геометрия и цвет',
      category: 'Креатив',
      image: '/images/look-creative-2.jpg',
      imageAlt: 'Урок по креативной графике и цветовым акцентам',
      techniques: [
        'Чёткая графика подводкой',
        'Смелые розовые акценты',
        'Трендовые детали кадра',
      ],
      description:
        'Как внедрять подиумные приёмы в съёмки для брендов и усиливать визуальный почерк мастера.',
    },
  ],

  // --------------------------------------------------------------------------
  // ТРАНСФОРМАЦИЯ ДО / ПОСЛЕ
  // --------------------------------------------------------------------------
  beforeAfter: {
    eyebrow: 'Разбор образа в деталях',
    title: 'ОТ ЧИСТОГО ХОЛСТА К ЖУРНАЛЬНОМУ РЕЗУЛЬТАТУ',
    subtitle:
      'Потяните разделитель или выберите приём ниже, чтобы увидеть логику работы над деталями лица.',
    beforeLabel: 'ДО',
    afterLabel: 'ПОСЛЕ',
    beforeImage: '/images/transform-before.jpg',
    afterImage: '/images/transform-after.jpg',
    beforeAlt: 'Модель до нанесения макияжа и укладки',
    afterAlt: 'Финальный образ модели с сияющей кожей и графичной стрелкой',
    techniques: [
      {
        id: 'skin',
        label: 'Дорогая сияющая кожа',
        detail:
          'Тонкое наслаивание увлажняющей базы и кремовой коррекции без эффекта маски и проваливания в поры.',
        hotspot: { x: 65, y: 41 },
      },
      {
        id: 'liner',
        label: 'Графичная стрелка и лифтинг',
        detail:
          'Вытягивание височной зоны и чистая линия ресничного края, визуально раскрывающие взгляд.',
        hotspot: { x: 72, y: 31 },
      },
      {
        id: 'lips',
        label: 'Стойкий глянец и объём губ',
        detail:
          'Мягкая расстушёвка контура с влажным бликом в центре, который держится весь вечер.',
        hotspot: { x: 47, y: 47 },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // КОМЬЮНИТИ И ОКРУЖЕНИЕ
  // --------------------------------------------------------------------------
  community: {
    eyebrow: 'Сила окружения',
    title: 'СРЕДА, ГДЕ НЕ ХОЧЕТСЯ ОСТАНАВЛИВАТЬСЯ',
    subtitle:
      'Закрытый чат мастеров со всего мира, взаимная поддержка, совместные съёмки и честный обмен опытом без токсичности.',
    pillars: [
      {
        id: 'pillar-chat',
        number: '01',
        title: 'Закрытый Telegram-чат 24/7',
        description:
          'Быстрые советы по продуктам, сложным клиентам, ценообразованию и выбору техники от коллег и Анны.',
      },
      {
        id: 'pillar-feedback',
        number: '02',
        title: 'Разборы работ без страха',
        description:
          'Деликатная и точная обратная связь, после которой сразу понятно, как докрутить образ до уровня глянца.',
      },
      {
        id: 'pillar-challenges',
        number: '03',
        title: 'Творческие челленджи и брифы',
        description:
          'Регулярные темы для портфолио, которые не дают выгореть и помогают системно обновлять ленту.',
      },
      {
        id: 'pillar-growth',
        number: '04',
        title: 'Рост чека и уверенности',
        description:
          'Когда рядом коллеги с сильным визуалом и продажами, повышать прайс и выходить на новые проекты проще.',
      },
    ],
    collageImages: [
      {
        src: '/images/look-creative-3.jpg',
        alt: 'Участницы клуба на творческой съёмке с цветными акцентами',
      },
      {
        src: '/images/backstage-light.jpg',
        alt: 'Закулисье бьюти-съёмки со студийным светом',
      },
      {
        src: '/images/look-smoky-2.jpg',
        alt: 'Вечерний макияж из коллекции уроков клуба',
      },
      {
        src: '/images/look-bronze-2.jpg',
        alt: 'Сияющий бронзовый образ из портфолио клуба',
      },
    ],
    telegramPreviewImage: '',
    telegramPreviewAlt: 'Скриншот закрытого Telegram-канала BEAUTY ЦЕХ CLUB',
    teachingImage: '',
    teachingImageAlt: 'Анна Воробей во время разбора работ участниц',
    insideCardTitle: 'Ритм закрытого клуба',
    insideRituals: [
      {
        id: 'ritual-channel',
        period: 'Закрытый Telegram-канал',
        detail: 'База из 50+ видеоуроков и списков продуктов доступна сразу после входа',
      },
      {
        id: 'ritual-streams',
        period: 'Еженедельно',
        detail: 'Живые эфиры с практикой по макияжу, укладкам, свету и съёмке',
      },
      {
        id: 'ritual-reviews',
        period: 'Разборы работ',
        detail: 'Персональная обратная связь от Анны по фото, тушёвке и ракурсу',
      },
      {
        id: 'ritual-chat',
        period: 'Чат 24/7',
        detail: 'Обсуждение сложных клиентов, косметичек и цен с коллегами',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // ОСНОВАТЕЛЬ КЛУБА
  // --------------------------------------------------------------------------
  founder: {
    eyebrow: 'Создатель и наставник',
    name: 'АННА ВОРОБЕЙ',
    role: 'Визажист, преподаватель и основатель BEAUTY ЦЕХ CLUB',
    bio: [
      'Более 10 лет в коммерческом макияже, свадебных сборах и съёмочных проектах. За это время обучила свыше 1 000 мастеров в России и за рубежом.',
      'BEAUTY ЦЕХ CLUB создан как живое рабочее пространство для тех, кто хочет видеть результат в деньгах, качестве работ и удовольствии от профессии каждый день.',
    ],
    quote:
      'Сильный мастер растёт там, где техника соединяется со вкусом, насмотренностью и поддержкой людей, которые говорят с тобой на одном языке.',
    studioImage: '/images/founder-studio.jpg',
    studioImageAlt: 'Анна Воробей в бьюти-студии',
    detailImage: '/images/founder-brush.jpg',
    detailImageAlt: 'Анна Воробей за работой кистью над деталями образа',
    teachingImage: '',
    teachingImageAlt: 'Анна Воробей в процессе обучения мастеров',
    metrics: [
      { id: 'years', value: '10+', label: 'лет в профессии' },
      { id: 'students', value: '1 000+', label: 'учениц по всему миру' },
      { id: 'courses', value: '50+', label: 'авторских обучений' },
    ],
  },

  // --------------------------------------------------------------------------
  // ОТЗЫВЫ УЧАСТНИЦ (демо-слоты, готовые к замене на скрины и видео Анны)
  // --------------------------------------------------------------------------
  reviewsSection: {
    eyebrow: 'Живой отклик',
    title: 'О КЛУБЕ ГОВОРЯТ ЕГО УЧАСТНИЦЫ',
    subtitle:
      'Впечатления мастеров после внедрения уроков по коже, свету и продвижению.',
    showDemoReviews: true,
    demoNotice: 'Демонстрационные карточки · живые отзывы загружаются',
  },
  reviews: [
    // Placeholder: замените на реальное фото результата ученицы
    {
      id: 'rev-2',
      type: 'transformation',
      author: 'Екатерина М.',
      role: 'Свадебный стилист',
      city: 'Санкт-Петербург',
      quote:
        'Наконец-то перестала бояться гладких пучков и плотных текстур на возрастной коже. В клубе всё объясняется настолько структурно, что рука сама встаёт.',
      resultNote: 'Свадебный образ за 85 минут',
      image: '/images/before-after-full.jpg',
      imageAlt: 'Результат участницы клуба: чистый макияж и укладка',
      imageAspect: 'landscape',
      isPlaceholder: true,
    },
    // Placeholder: замените на скрин из Telegram-чата клуба
    {
      id: 'rev-1',
      type: 'text',
      author: 'Алина К.',
      role: 'Визажист, 3 года в профессии',
      city: 'Москва',
      quote:
        'После эфира по кремовой коррекции и свету на телефон клиентки стали сами спрашивать, кто меня фотографировал. Подняла чек с 4\u00A0500 до 6\u00A0500 рублей за декабрь.',
      resultNote: 'Рост чека +44% за месяц',
      isPlaceholder: true,
    },
    // Placeholder: добавьте videoUrl для реального видеоотзыва ученицы
    {
      id: 'rev-3',
      type: 'video',
      author: 'Дарья С.',
      role: 'Визажист',
      city: 'Казань',
      quote:
        'Чат в Телеграме заменил мне кучу разрозненных курсов. Любой вопрос по косметичке или сложным волосам решается за 10 минут.',
      videoDuration: '',
      image: '/images/look-creative-1.jpg',
      imageAlt: 'Отзыв участницы клуба о практике в BEAUTY ЦЕХ CLUB',
      isPlaceholder: true,
    },
    // Placeholder: замените на фото работы участницы
    {
      id: 'rev-4',
      type: 'transformation',
      author: 'Мария В.',
      role: 'Бьюти-мастер',
      city: 'Екатеринбург',
      quote:
        'Сделала серию бронзовых портфолио по уроку Анны, выложила Reels со схемой света и получила 9 новых записей на корпоративы.',
      resultNote: '9 новых записей с Reels',
      image: '/images/look-bronze-1.jpg',
      imageAlt: 'Бронзовый образ участницы клуба для портфолио',
      isPlaceholder: true,
    },
    // Placeholder: добавьте videoUrl для второго реального видеоотзыва ученицы
    {
      id: 'rev-5',
      type: 'video',
      author: 'София Л.',
      role: 'Стилист по макияжу',
      city: 'Дубай',
      quote:
        'Обожаю разборы работ в конце месяца. Анна всегда находит те самые два миллиметра в тушёвке или ракурсе, которые меняют всё впечатление от кадра.',
      videoDuration: '',
      image: '/images/look-smoky-2.jpg',
      imageAlt: 'Отзыв участницы клуба о разборах работ с Анной Воробей',
      isPlaceholder: true,
    },
  ],

  // --------------------------------------------------------------------------
  // ТАРИФЫ И ССЫЛКИ НА ОПЛАТУ
  // --------------------------------------------------------------------------
  tariffsSection: {
    eyebrow: 'Условия участия',
    title: 'СТАНЬ ЧАСТЬЮ BEAUTY ЦЕХ CLUB',
    subtitle:
      'Полный доступ к закрытому Telegram-каналу с базой уроков, прямыми эфирами месяца и чатом комьюнити сразу после оплаты.',
    note: 'Доступ открывается автоматически через бота @beautyvorobey_bot в течение 1 минуты.',
  },
  tariffs: [
    {
      id: '1m',
      name: '1 месяц',
      badge: 'Знакомство с клубом',
      price: '1\u00A0419\u00A0₽',
      periodLabel: 'за 30 дней доступа',
      description:
        'Идеальный формат, чтобы протестировать уроки, эфиры декабря и атмосферу закрытого комьюнити.',
      features: [
        'Доступ ко всей базе из 50+ уроков',
        '4 живых эфира декабря и их записи',
        'Закрытый Telegram-чат с Анной и мастерами',
        'Гайды по свету, ретуши и нейросетям',
      ],
      ctaLabel: 'Выбрать 1 месяц',
      featured: false,
      paymentUrl: '',
    },
    {
      id: '3m',
      name: '3 месяца',
      badge: 'Выгодное участие',
      price: '2\u00A0900\u00A0₽',
      periodLabel: 'за 90 дней доступа',
      perMonth: '967\u00A0₽ в месяц',
      savingsBadge: 'Экономия 1\u00A0357\u00A0₽',
      description:
        'Системный рост техники, портфолио и дохода за сезон вместе с наставником и сильным окружением.',
      features: [
        'Всё из тарифа на 1 месяц без ограничений',
        'Приоритет на разборах работ в прямом эфире',
        'Пополнение базы уроков на протяжении 3 месяцев',
        'Фиксация выгодной стоимости на период подписки',
      ],
      ctaLabel: 'Вступить на 3 месяца',
      featured: true,
      paymentUrl: '',
    },
  ],

  // --------------------------------------------------------------------------
  // FAQ (5 ЧАСТЫХ ВОПРОСОВ)
  // --------------------------------------------------------------------------
  faqSection: {
    eyebrow: 'Частые вопросы',
    title: 'ВСЁ, ЧТО ВАЖНО ЗНАТЬ ПЕРЕД СТАРТОМ',
    subtitle:
      'Если останутся вопросы, напишите Анне напрямую в Telegram @vorobey_anna.',
  },
  faq: [
    {
      id: 'faq-format',
      question: 'Как проходит обучение?',
      answer:
        'После оплаты бот @beautyvorobey_bot сразу открывает доступ в закрытый Telegram-канал и чат клуба. Уроки выходят в формате коротких структурированных видео в HD, а 4 раза в месяц проходят прямые эфиры с записью.',
    },
    {
      id: 'faq-time',
      question: 'Сколько времени нужно?',
      answer:
        'Большинство уроков длятся 20-40 минут. Вы можете смотреть их в удобном темпе между записями клиентов или повторять техники на отработках раз в неделю.',
    },
    {
      id: 'faq-archive',
      question: 'Есть ли доступ к прошлым урокам?',
      answer:
        'Да, сразу после вступления вам открывается вся библиотека предыдущих уроков и записей эфиров по макияжу, причёскам, свету, продвижению и нейросетям.',
    },
    {
      id: 'faq-audience',
      question: 'Кому подойдёт клуб?',
      answer:
        'Клуб создан для практикующих и начинающих визажистов, мастеров по причёскам и бьюти-стилистов, которые хотят освежить технику, поднять качество портфолио и системно привлекать платёжеспособных клиентов.',
    },
    {
      id: 'faq-payment',
      question: 'Как оплатить и отменить подписку?',
      answer:
        'Оплатить можно банковской картой РФ, через СБП или с помощью Telegram-бота. Управлять подпиской и отменить продление можно в любой момент в один клик внутри бота @beautyvorobey_bot без скрытых условий.',
    },
  ],

  // --------------------------------------------------------------------------
  // ФИНАЛЬНЫЙ ПРИЗЫВ И ПОДВАЛ
  // --------------------------------------------------------------------------
  footer: {
    closingEyebrow: 'Следующий шаг',
    closingTitle: 'ТВОЙ РОСТ НАЧИНАЕТСЯ В ОКРУЖЕНИИ СИЛЬНЫХ',
    closingSubtitle:
      'Присоединяйся к BEAUTY ЦЕХ CLUB сегодня и получи доступ к эфирам декабря и всей библиотеке уроков.',
    closingCta: 'Вступить в клуб',
    legalNote: 'BEAUTY ЦЕХ CLUB. Авторский проект Анны Воробей.',
  },
};
