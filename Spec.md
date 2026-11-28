# Spec — Техническая спецификация

## 1. Архитектура и технологический стек

- **Фреймворк:** Next.js 15+ (App Router, React 19, TypeScript strict mode)
- **Стилизация:** Tailwind CSS v4 (только тёмная тема Creator Studio)
- **Шрифты:** `next/font/google` — `Inter` (основной гротеск) и `JetBrains_Mono` (числа, баллы, счётчики)
- **Иконки:** `lucide-react`
- **Валидация схем:** `zod`
- **ИИ-интеграция:** `@google/genai` (официальный Google Gen AI SDK), модель по умолчанию: **`gemini-3.1-flash-lite`**
- **Тестирование E2E:** `@playwright/test`
- **Линтинг и контроль типов:** ESLint (`eslint-config-next`) + `tsc --noEmit`
- **Хостинг:** Vercel (Serverless Route Handlers для `/api/*`)

---

## 2. Структура проекта

```text
/
├── PRD.md
├── Spec.md
├── Tasks.md
├── README.md
├── .env.example
├── playwright.config.ts
├── e2e/
│   └── evaluator.spec.ts
└── src/
    ├── app/
    │   ├── layout.tsx                 # Подключение шрифтов Inter & JetBrains Mono, метаданные, тёмный фон
    │   ├── globals.css                # Токены Creator Studio (Dark Slate + Emerald/Lime)
    │   ├── page.tsx                   # Главная страница (Split-screen студия)
    │   └── api/
    │       ├── evaluate-idea/
    │       │   └── route.ts           # POST: оценка идеи ролика через Gemini 3.1 Flash-Lite
    │       └── evaluate-metadata/
    │           └── route.ts           # POST: оценка названия, описания и тегов
    ├── components/
    │   ├── StudioWorkspace.tsx        # Главный клиентский контейнер (вкладки, перенос контекста, split-screen)
    │   ├── HeaderBar.tsx              # Шапка студии, бейдж модели, переключатель платформ и вкладок
    │   ├── IdeaForm.tsx               # Форма оценки идеи + тумблер AI Rewrite + «Вставить пример»
    │   ├── MetadataForm.tsx           # Форма названия/описания/тегов, счётчики, чипсы + «Вставить пример»
    │   ├── TagChipsInput.tsx          # Интерактивный ввод тегов чипсами (Enter, запятая, удаление)
    │   ├── FeedPreviewCard.tsx        # Компактное превью карточки для YouTube / Shorts / Reels
    │   ├── EvaluationDashboard.tsx    # Правая панель: пустое состояние, skeleton, ошибки, отчёт
    │   ├── AnalysisSkeleton.tsx       # Плавный skeleton-загрузчик + пошаговый статус анализа
    │   ├── RadialGauge.tsx            # SVG кольцевой индикатор общего балла 0–100
    │   ├── CriteriaBars.tsx           # Цветные прогресс-бары по 5 критериям
    │   └── RewriteSection.tsx         # Блок улучшенных вариантов (заголовки, описание, теги) с копированием в 1 клик
    └── lib/
        ├── platforms.ts               # Конфигурация YouTube Long / YouTube Shorts / Instagram Reels (лимиты, подписи)
        ├── schemas.ts                 # Zod-схемы запросов и структурированного ответа ИИ
        ├── examples.ts                # Реалистичные примеры для каждой платформы и вкладки
        └── gemini.ts                  # Клиент @google/genai (gemini-3.1-flash-lite), промпты и парсинг JSON
```

---

## 3. Конфигурация платформ (`src/lib/platforms.ts`)

| Параметр | `youtube-long` | `youtube-shorts` | `instagram-reels` |
| --- | --- | --- | --- |
| Название | YouTube (Длинное) | YouTube Shorts | Instagram Reels |
| Лимит заголовка (макс / оптим.) | 100 / 60 симв. | 100 / 50 симв. | 125 / 60 симв. (хук-строка) |
| Лимит описания | 5000 симв. | 1000 симв. | 2200 симв. |
| Рекомендуемо тегов / хэштегов | до 15 тегов | до 8 хэштегов | до 10 хэштегов |
| Формат Feed Preview | 16:9 карточка YouTube (обрезка после ~60 симв.) | 9:16 мини-карточка Shorts | 9:16 мини-карточка Reels с нижней подписью |

---

## 4. API-контракты

### 4.1. `POST /api/evaluate-idea`
**Тело запроса (`EvaluateIdeaRequest`):**
```json
{
  "platform": "youtube-long | youtube-shorts | instagram-reels",
  "idea": "string (10..2000)",
  "audience": "string (0..300, optional)",
  "hook": "string (0..500, optional)",
  "includeRewrite": true
}
```

### 4.2. `POST /api/evaluate-metadata`
**Тело запроса (`EvaluateMetadataRequest`):**
```json
{
  "platform": "youtube-long | youtube-shorts | instagram-reels",
  "title": "string (2..200)",
  "description": "string (0..5000)",
  "tags": ["string (1..60)"],
  "ideaContext": "string (0..1000, optional)",
  "includeRewrite": true
}
```

### 4.3. Унифицированный ответ (`EvaluationResult`)
```json
{
  "overallScore": 78,
  "verdict": "Сильный потенциал",
  "verdictSummary": "Краткий честный вывод на 1–2 предложения.",
  "criteria": [
    {
      "key": "hook_ctr",
      "label": "Хук / CTR",
      "score": 82,
      "comment": "Конкретный разбор по критерию."
    },
    {
      "key": "retention",
      "label": "Удержание",
      "score": 74,
      "comment": "..."
    },
    {
      "key": "seo",
      "label": "SEO / Поиск",
      "score": 70,
      "comment": "..."
    },
    {
      "key": "virality",
      "label": "Виральность",
      "score": 80,
      "comment": "..."
    },
    {
      "key": "audience_fit",
      "label": "Релевантность ЦА",
      "score": 85,
      "comment": "..."
    }
  ],
  "strengths": ["Сильная сторона 1", "Сильная сторона 2"],
  "weaknesses": ["Честная слабость 1", "Честная слабость 2"],
  "actionableFixes": ["Конкретная правка 1", "Конкретная правка 2", "Конкретная правка 3"],
  "rewrites": {
    "titles": [
      { "text": "Улучшенный заголовок 1", "angle": "Любопытство / контраст" }
    ],
    "description": "Оптимизированное описание ролика...",
    "tags": ["тег1", "тег2", "тег3"]
  },
  "meta": {
    "model": "gemini-3.1-flash-lite",
    "platform": "youtube-long",
    "mode": "idea"
  }
}
```
> Примечание: если `includeRewrite === false`, поле `rewrites` возвращается как `null` и в промпте явно указывается выдать только строгую честную критику и баллы без переписывания.

### 4.4. Обработка ошибок API
- `400 Bad Request` — ошибка Zod-валидации входных данных (с читаемым русским сообщением).
- `503 Service Unavailable` — отсутствует `GEMINI_API_KEY` на сервере (возвращается понятная инструкция по настройке ключа).
- `502 Bad Gateway` / `500 Internal Server Error` — сбой внешнего API Gemini или невалидный ответ.

---

## 5. Интеграция с Gemini 3.1 Flash-Lite (`src/lib/gemini.ts`)

- Используется пакет `@google/genai` (`new GoogleGenAI({ apiKey })`).
- Модель: `process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite'`.
- Режим структурированного вывода: `config: { responseMimeType: 'application/json', responseSchema: ..., temperature: 0.4, systemInstruction: ... }`.
- Системная инструкция на русском языке задаёт роль опытного YouTube/Reels-стратега и строгого критика:
  - запрещает завышать баллы и льстить;
  - требует конкретики, привязанной к выбранной платформе (YouTube Long / YouTube Shorts / Instagram Reels);
  - для `includeRewrite: true` генерирует 3–5 разноплановых заголовков, готовое описание и список релевантных тегов.
- Результат дополнительно прогоняется через `EvaluationResultSchema.parse(...)` (Zod) перед отправкой клиенту.

---

## 6. Дизайн-система (Dark Slate + Emerald/Lime)

- **Фоны:**
  - Base Canvas: `#090D12`
  - Elevated Surface: `#0F161E`
  - Card / Input Surface: `#141D27`
  - Border Subtle: `#1F2D3A`
  - Border Focus: `#10B981`
- **Акценты:**
  - Primary Emerald: `#10B981` (кнопки действий, активные табы, высокий балл)
  - Secondary Lime: `#84CC16` (подсветка роста, градиент Radial Gauge)
- **Семантика оценок:**
  - `0–49`: `#F43F5E` (rose/красный — риск провала)
  - `50–74`: `#F59E0B` (amber/янтарный — требует доработки)
  - `75–100`: `#10B981` → `#84CC16` (изумрудно-лаймовый — сильный потенциал)
- **Типографика:**
  - UI текст: `var(--font-inter)`
  - Числа, баллы, лимиты, счётчики: `var(--font-jetbrains-mono)` (`tabular-nums`)

---

## 7. План проверки и тестирования

1. **Линтинг:** `npm run lint` (0 ошибок, 0 предупреждений).
2. **Проверка типов:** `npx tsc --noEmit` (0 ошибок).
3. **Production-сборка:** `npm run build` (успешная сборка всех страниц и Route Handlers).
4. **Playwright E2E-тесты (`npx playwright test`):**
   - Проверка начального рендера, тёмной темы и split-screen структуры;
   - Переключение платформ (`YouTube`, `Shorts`, `Instagram Reels`) и обновление лимитов + Feed Preview;
   - Кнопка «Вставить пример» в обеих вкладках;
   - Добавление и удаление чипсов тегов, живые счётчики символов;
   - Выполнение оценки идеи (с моком API `/api/evaluate-idea`), проверка пошагового skeleton-лоадера, Radial Gauge, 5 прогресс-баров, честной критики и блока рерайта;
   - Режим «Только честная критика» (`includeRewrite: false`);
   - Перенос контекста из вкладки «Оценка идеи» во вкладку «Оценка метаданных»;
   - Выполнение оценки метаданных (с моком API `/api/evaluate-metadata`) и копирование улучшенного заголовка/описания/тегов в 1 клик;
   - Обработка ошибки API (отображение аккуратного error-состояния без падения интерфейса);
   - Мобильный viewport (`390x844`) — проверка адаптивности без горизонтального скролла.
