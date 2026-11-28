# VideoPulse AI — Creator Studio

Веб-инструмент на базе **Google Gemini 3.8 Flash** (`gemini-3.8-flash`, `thinkingLevel: MEDIUM`) для объективной оценки **идей новых роликов** и аудита **названия, описания и тегов** для **YouTube (длинные видео + Shorts)** и **Instagram Reels**.

## Возможности

- **3 формата платформ:** `YouTube (Длинное)`, `YouTube Shorts` и `Instagram Reels` — автоматическая адаптация критериев, лимитов символов, хэштегов и превью.
- **Две основные вкладки с переносом контекста:**
  - **Оценка идеи** — разбор концепции, аудитории и хука до начала съёмок.
  - **Оценка метаданных** — аудит названия, описания и интерактивных чипсов тегов с живыми счётчиками символов и компактным **Feed Preview** (с предупреждением об обрезке заголовка).
- **Комплексный скоринг 0–100:** кольцевой индикатор (`Radial Gauge`) + цветные прогресс-бары по 5 критериям (`Хук / CTR`, `Удержание`, `SEO / Поиск`, `Виральность`, `Релевантность ЦА`).
- **Два режима ответа:** честная критика без лести и конкретные правки + переключатель **AI Rewrite** (3–5 заголовков, оптимизированное описание и теги с копированием в 1 клик и переносом в форму).
- **Stateless-архитектура:** без регистрации, без базы данных и без сохранения истории.

## Документация проекта

- [PRD.md](./PRD.md) — продуктовые требования и дизайн-решения
- [Spec.md](./Spec.md) — техническая спецификация и API-контракты
- [Tasks.md](./Tasks.md) — пошаговый план реализации

## Быстрый старт

1. Установите зависимости:
   ```bash
   npm install
   ```

2. Создайте `.env.local` на основе `.env.example` и укажите ваш ключ Google AI Studio:
   ```env
   GEMINI_API_KEY=ваш_ключ_из_google_ai_studio
   GEMINI_MODEL=gemini-3.8-flash
   GEMINI_THINKING_LEVEL=MEDIUM
   ```

3. Запустите dev-сервер:
   ```bash
   npm run dev
   ```
   Откройте [http://localhost:3000](http://localhost:3000).

## Проверка качества и тестирование

```bash
# ESLint
npm run lint

# Проверка типов TypeScript
npm run typecheck

# Production-сборка
npm run build

# Playwright E2E-тесты (запускаются против production-сборки)
npm run test:e2e
```

## Публикация на GitHub (GitHub CLI) и деплой на Vercel (Vercel CLI)

### 1. GitHub CLI (`gh`)
```bash
gh auth login
gh repo create videopulse-ai --public --source=. --remote=origin --push
```

### 2. Vercel CLI (`vercel`)
```bash
vercel login
vercel link
vercel env add GEMINI_API_KEY production
vercel env add GEMINI_MODEL production           # gemini-3.8-flash
vercel env add GEMINI_THINKING_LEVEL production  # MEDIUM
vercel --prod
```
