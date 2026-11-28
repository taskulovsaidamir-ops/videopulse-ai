import { expect, test } from "@playwright/test";

const MOCK_IDEA_RESULT = {
  overallScore: 84,
  verdict: "Сильный потенциал",
  verdictSummary:
    "Чёткий контраст и понятная интрига для целевой аудитории. Идея готова к съёмке после небольшого усиления финала.",
  criteria: [
    {
      key: "hook_ctr",
      label: "Хук / CTR",
      score: 88,
      comment: "Слепой тест камеры за $3000 против телефона сразу цепляет любопытство.",
    },
    {
      key: "retention",
      label: "Удержание",
      score: 82,
      comment: "Интрига с голосованием 50 зрителей держит внимание до развязки.",
    },
    {
      key: "seo",
      label: "SEO / Поиск",
      score: 76,
      comment: "Есть хороший спрос по запросам о съёмке на телефон и старте на YouTube.",
    },
    {
      key: "virality",
      label: "Виральность",
      score: 85,
      comment: "Зрители активно спорят в комментариях, нужна ли дорогая техника.",
    },
    {
      key: "audience_fit",
      label: "Релевантность ЦА",
      score: 89,
      comment: "Точно бьёт в боль новичков, откладывающих старт канала.",
    },
  ],
  strengths: [
    "Сильный измеримый эксперимент вместо абстрактных советов.",
    "Прозрачная визуальная проверка «До / После» на реальных зрителях.",
  ],
  weaknesses: [
    "В середине ролика темп может просесть без промежуточных выводов.",
    "Не раскрыта роль света — зрители могут списать результат на студийное освещение.",
  ],
  actionableFixes: [
    "Озвучьте правила эксперимента и равные условия по свету на 0:25.",
    "Покажите первый микро-результат слепого теста уже на 2-й минуте.",
    "В финале дайте короткий чек-лист бюджета старта до $50.",
  ],
  rewrites: {
    titles: [
      {
        text: "Телефон за $0 vs Камера за $3000: зрители не отличили",
        angle: "Контраст + результат",
      },
      {
        text: "14 дней снимал YouTube на телефон — вот что стало с удержанием",
        angle: "Личный эксперимент",
      },
      {
        text: "Нужна ли дорогая камера для YouTube в 2026? Слепой тест",
        angle: "SEO + вопрос",
      },
    ],
    description:
      "Проверяю вслепую: заметят ли 50 зрителей разницу между смартфоном с микрофоном за $25 и камерой за $3000.\n\nТаймкоды:\n00:00 Условия слепого теста\n02:10 Звук против картинки\n06:40 Итоги удержания",
    tags: [
      "съемка на телефон",
      "как начать ютуб",
      "бюджетный ютуб",
      "камера для ютуба",
      "удержание аудитории",
      "монтаж видео",
    ],
  },
  meta: {
    model: "gemini-3.8-flash (medium)",
    platform: "youtube-long",
    mode: "idea",
  },
};

const MOCK_METADATA_RESULT = {
  overallScore: 68,
  verdict: "Требует доработки",
  verdictSummary:
    "Упаковка понятная, но заголовок обрезается в мобильной ленте, а первые строки описания не усиливают клик.",
  criteria: [
    {
      key: "hook_ctr",
      label: "Хук / CTR",
      score: 64,
      comment: "Заголовок длиннее 60 символов — концовка с интригой теряется в ленте.",
    },
    {
      key: "retention",
      label: "Удержание",
      score: 72,
      comment: "Обещание в названии совпадает с таймкодами описания.",
    },
    {
      key: "seo",
      label: "SEO / Поиск",
      score: 74,
      comment: "Ключевые фразы присутствуют, но их стоит поднять в первую строку.",
    },
    {
      key: "virality",
      label: "Виральность",
      score: 61,
      comment: "Не хватает провокационного контраста для дискуссии.",
    },
    {
      key: "audience_fit",
      label: "Релевантность ЦА",
      score: 70,
      comment: "Понятно для новичков, но можно сфокусировать сильнее на результате.",
    },
  ],
  strengths: [
    "Есть чёткие таймкоды в описании.",
    "Теги соответствуют тематике ролика без спама.",
  ],
  weaknesses: [
    "Длина заголовка превышает оптимальные 60 символов.",
    "В описании нет сильного CTA в конце.",
  ],
  actionableFixes: [
    "Сократите заголовок до 55–58 символов, убрав вводные слова.",
    "Вынесите главный результат теста в первую строку описания.",
  ],
  rewrites: {
    titles: [
      {
        text: "Снимал на телефон 14 дней вместо камеры $3000",
        angle: "Короткий CTR",
      },
      {
        text: "Телефон против камеры за $3000 — честный тест",
        angle: "Прямой контраст",
      },
      {
        text: "Почему дорогая камера не спасёт ваш YouTube",
        angle: "Слом шаблона",
      },
    ],
    description:
      "Сравнил удержание и картинку смартфона против камеры за $3000 на реальных видео.\n\nСмотрите результаты слепого теста и напишите в комментариях, угадали ли вы кадр!",
    tags: ["youtube старт", "съемка на смартфон", "тест камеры", "продвижение ютуб"],
  },
  meta: {
    model: "gemini-3.8-flash (medium)",
    platform: "youtube-long",
    mode: "metadata",
  },
};

test.describe("VideoPulse AI — Creator Studio E2E", () => {
  test("отображает тёмный Creator Studio, платформы, вкладки и пустой дашборд", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByText("VideoPulse AI").first()).toBeVisible();
    await expect(page.getByText("gemini-3.8-flash · medium").first()).toBeVisible();
    await expect(page.getByTestId("platform-youtube-long")).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await expect(page.getByTestId("platform-youtube-shorts")).toBeVisible();
    await expect(page.getByTestId("platform-instagram-reels")).toBeVisible();
    await expect(page.getByTestId("tab-idea")).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("evaluation-empty-state")).toBeVisible();
  });

  test("переключает платформы (YouTube, Shorts, Reels), обновляет лимиты, чипсы тегов и Feed Preview", async ({
    page,
  }) => {
    await page.goto("/");

    // Переключаемся на вкладку метаданных
    await page.getByTestId("tab-metadata").click();
    await expect(page.getByTestId("metadata-form")).toBeVisible();
    await expect(page.getByTestId("title-char-counter")).toContainText("/ 100");
    await expect(page.getByTestId("description-char-counter")).toContainText("/ 5000");

    // Переключаемся на Instagram Reels — лимиты и Feed Preview адаптируются
    await page.getByTestId("platform-instagram-reels").click();
    await expect(page.getByTestId("title-char-counter")).toContainText("/ 125");
    await expect(page.getByTestId("description-char-counter")).toContainText("/ 2200");
    await expect(page.getByTestId("feed-preview-card")).toContainText("Instagram Reels");

    // Длинный заголовок вызывает предупреждение об обрезке в Feed Preview
    const longTitle =
      "Очень длинная первая строка подписи для Instagram Reels, которая точно обрежется в ленте пользователя";
    await page.getByTestId("metadata-title-input").fill(longTitle);
    await expect(page.getByTestId("preview-truncation-warning")).toBeVisible();

    // Интерактивные чипсы тегов: добавление по Enter, через запятую и удаление
    const tagsInput = page.getByTestId("tags-input");
    await tagsInput.fill("рилс2026");
    await tagsInput.press("Enter");
    await tagsInput.fill("контент, продвижение");
    await page.getByTestId("add-tag-button").click();

    await expect(page.getByTestId("tag-chip")).toHaveCount(3);
    await expect(page.getByTestId("tag-chips-list")).toContainText("#рилс2026");
    await expect(page.getByTestId("tags-counter")).toContainText("3 / 10");

    // Удаление одного чипса
    await page.getByRole("button", { name: "Удалить тег контент" }).click();
    await expect(page.getByTestId("tag-chip")).toHaveCount(2);

    // Вставка примера под Shorts
    await page.getByTestId("platform-youtube-shorts").click();
    await page.getByTestId("insert-metadata-example").click();
    await expect(page.getByTestId("metadata-title-input")).not.toHaveValue("");
    await expect(page.getByTestId("tag-chip").first()).toBeVisible();
  });

  test("выполняет оценку идеи с skeleton-статусом, Radial Gauge, 5 критериями и переносом в метаданные", async ({
    page,
  }) => {
    await page.route("**/api/evaluate-idea", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 350));
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(MOCK_IDEA_RESULT),
      });
    });

    await page.goto("/");

    // Заполняем примером
    await page.getByTestId("insert-idea-example").click();
    await expect(page.getByTestId("idea-input")).not.toHaveValue("");

    // Отправляем на оценку
    await page.getByTestId("submit-idea").click();

    // Видим skeleton и пошаговый статус
    await expect(page.getByTestId("analysis-skeleton")).toBeVisible();
    await expect(page.getByTestId("analysis-step-status")).toBeVisible();

    // После ответа отображается полный дашборд
    await expect(page.getByTestId("evaluation-result")).toBeVisible();
    await expect(page.getByTestId("overall-score-value")).toHaveText("84");
    await expect(page.getByTestId("verdict-badge")).toHaveText("Сильный потенциал");

    // Все 5 критериев отображены
    await expect(page.getByTestId("criterion-hook_ctr")).toBeVisible();
    await expect(page.getByTestId("criterion-retention")).toBeVisible();
    await expect(page.getByTestId("criterion-seo")).toBeVisible();
    await expect(page.getByTestId("criterion-virality")).toBeVisible();
    await expect(page.getByTestId("criterion-audience_fit")).toBeVisible();

    // Честная критика + блок AI Rewrite
    await expect(page.getByTestId("strengths-card")).toBeVisible();
    await expect(page.getByTestId("weaknesses-card")).toBeVisible();
    await expect(page.getByTestId("actionable-fixes-card")).toBeVisible();
    await expect(page.getByTestId("rewrite-section")).toBeVisible();

    // Перенос контекста и улучшений во вкладку «Оценка метаданных»
    await page.getByTestId("apply-all-rewrites-btn").click();
    await expect(page.getByTestId("tab-metadata")).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("transferred-idea-context")).toBeVisible();
    await expect(page.getByTestId("metadata-title-input")).toHaveValue(
      MOCK_IDEA_RESULT.rewrites.titles[0].text
    );
    await expect(page.getByTestId("tag-chip")).toHaveCount(6);
  });

  test("поддерживает режим «Только честная критика и баллы» без AI Rewrite", async ({
    page,
  }) => {
    let capturedIncludeRewrite: boolean | undefined;

    await page.route("**/api/evaluate-idea", async (route) => {
      const payload = route.request().postDataJSON();
      capturedIncludeRewrite = payload?.includeRewrite;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ...MOCK_IDEA_RESULT,
          rewrites: null,
        }),
      });
    });

    await page.goto("/");
    await page.getByTestId("insert-idea-example").click();

    // Выключаем AI Rewrite
    await page.getByTestId("idea-rewrite-toggle").uncheck({ force: true });
    await page.getByTestId("submit-idea").click();

    await expect(page.getByTestId("evaluation-result")).toBeVisible();
    expect(capturedIncludeRewrite).toBe(false);
    await expect(page.getByTestId("rewrite-section")).toHaveCount(0);
    await expect(page.getByTestId("critique-only-notice")).toBeVisible();
  });

  test("выполняет оценку метаданных и копирует улучшенные варианты в 1 клик", async ({
    page,
  }) => {
    await page.route("**/api/evaluate-metadata", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(MOCK_METADATA_RESULT),
      });
    });

    await page.goto("/");
    await page.getByTestId("tab-metadata").click();
    await page.getByTestId("insert-metadata-example").click();
    await page.getByTestId("submit-metadata").click();

    await expect(page.getByTestId("evaluation-result")).toBeVisible();
    await expect(page.getByTestId("overall-score-value")).toHaveText("68");
    await expect(page.getByTestId("verdict-badge")).toHaveText("Требует доработки");

    // Копирование заголовка в 1 клик
    const copyTitleBtn = page.getByTestId("copy-title-0");
    await copyTitleBtn.click();
    await expect(copyTitleBtn).toContainText("Скопировано");

    // Копирование тегов в 1 клик
    const copyTagsBtn = page.getByTestId("copy-tags-btn");
    await copyTagsBtn.click();
    await expect(copyTagsBtn).toContainText("Скопировано");
  });

  test("корректно обрабатывает ошибку API и восстанавливается после повторного запроса", async ({
    page,
  }) => {
    let attempts = 0;

    await page.route("**/api/evaluate-idea", async (route) => {
      attempts += 1;
      if (attempts === 1) {
        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({
            error: "Серверный ключ GEMINI_API_KEY не настроен.",
          }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(MOCK_IDEA_RESULT),
      });
    });

    await page.goto("/");
    await page.getByTestId("insert-idea-example").click();
    await page.getByTestId("submit-idea").click();

    await expect(page.getByTestId("evaluation-error")).toBeVisible();
    await expect(page.getByTestId("evaluation-error")).toContainText("GEMINI_API_KEY");

    await page.getByTestId("retry-evaluation-btn").click();
    await expect(page.getByTestId("evaluation-result")).toBeVisible();
    await expect(page.getByTestId("overall-score-value")).toHaveText("84");
  });

  test("серверные API-роуты валидируют некорректные запросы (HTTP 400)", async ({
    request,
  }) => {
    const badIdea = await request.post("/api/evaluate-idea", {
      data: { platform: "youtube-long", idea: "коротко" },
    });
    expect(badIdea.status()).toBe(400);
    const badIdeaBody = await badIdea.json();
    expect(badIdeaBody.error).toContain("минимум 10 символов");

    const badMeta = await request.post("/api/evaluate-metadata", {
      data: { platform: "instagram-reels", title: "", description: "", tags: [] },
    });
    expect(badMeta.status()).toBe(400);
    const badMetaBody = await badMeta.json();
    expect(badMetaBody.error).toContain("минимум 2 символа");
  });

  test("адаптивная мобильная вёрстка без горизонтального переполнения (390×844)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page.getByTestId("tab-metadata").click();
    await page.getByTestId("insert-metadata-example").click();

    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 1;
    });
    expect(hasOverflow).toBe(false);
    await expect(page.getByTestId("feed-preview-card")).toBeVisible();
  });
});
