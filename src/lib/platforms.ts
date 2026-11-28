export type PlatformId = "youtube-long" | "youtube-shorts" | "instagram-reels";

export interface PlatformConfig {
  id: PlatformId;
  name: string;
  shortName: string;
  aspectLabel: string;
  tagline: string;
  titleLabel: string;
  titlePlaceholder: string;
  titleMax: number;
  titleOptimal: number;
  previewTruncateAt: number;
  descriptionLabel: string;
  descriptionPlaceholder: string;
  descriptionMax: number;
  tagsLabel: string;
  tagsPlaceholder: string;
  tagPrefix: "" | "#";
  recommendedTagsMax: number;
  algorithmFocus: string;
}

export const PLATFORMS: Record<PlatformId, PlatformConfig> = {
  "youtube-long": {
    id: "youtube-long",
    name: "YouTube (Длинное)",
    shortName: "YouTube",
    aspectLabel: "16:9",
    tagline: "CTR заголовка, удержание и YouTube SEO",
    titleLabel: "Название видео",
    titlePlaceholder: "Например: Как я набрал 100 000 подписчиков за 90 дней без рекламы",
    titleMax: 100,
    titleOptimal: 60,
    previewTruncateAt: 62,
    descriptionLabel: "Описание видео",
    descriptionPlaceholder:
      "Первые 2 строки видны в поиске — раскройте ценность ролика, добавьте таймкоды и ключевые запросы...",
    descriptionMax: 5000,
    tagsLabel: "Теги видео",
    tagsPlaceholder: "Введите тег и нажмите Enter или запятую...",
    tagPrefix: "",
    recommendedTagsMax: 15,
    algorithmFocus:
      "Длинные видео YouTube: решают CTR связки «заголовок + превью», удержание первых 30 секунд (обещание = доставка ценности), глубина просмотра, поисковый спрос (YouTube SEO) и первые 2 строки описания.",
  },
  "youtube-shorts": {
    id: "youtube-shorts",
    name: "YouTube Shorts",
    shortName: "Shorts",
    aspectLabel: "9:16",
    tagline: "Хук 0–2 сек, досматриваемость и цикл",
    titleLabel: "Заголовок Shorts",
    titlePlaceholder: "Например: Эта ошибка убивает 90% твоих Shorts #shorts",
    titleMax: 100,
    titleOptimal: 50,
    previewTruncateAt: 48,
    descriptionLabel: "Описание Shorts",
    descriptionPlaceholder:
      "Краткое дополнение к ролику, призыв к комментарию и ключевые слова для ленты Shorts...",
    descriptionMax: 1000,
    tagsLabel: "Хэштеги и теги",
    tagsPlaceholder: "Добавьте хэштег (Enter или запятая)...",
    tagPrefix: "#",
    recommendedTagsMax: 8,
    algorithmFocus:
      "YouTube Shorts: решает процент просмотренных vs пролистанных (Swiped Away) за первые 1–2 секунды, досматриваемость выше 90–100% (эффект петли), сверхкороткий интригующий заголовок и точные тематические хэштеги.",
  },
  "instagram-reels": {
    id: "instagram-reels",
    name: "Instagram Reels",
    shortName: "Reels",
    aspectLabel: "9:16",
    tagline: "Остановка скролла, репосты и сохранения",
    titleLabel: "Первая строка / хук подписи",
    titlePlaceholder: "Например: 3 причины, почему твои Reels замирают на 300 просмотрах 👇",
    titleMax: 125,
    titleOptimal: 55,
    previewTruncateAt: 54,
    descriptionLabel: "Подпись под Reels",
    descriptionPlaceholder:
      "Разверните мысль после первой строки, добавьте триггер на сохранение или отправку другу...",
    descriptionMax: 2200,
    tagsLabel: "Хэштеги Reels",
    tagsPlaceholder: "Добавьте хэштег (Enter или запятая)...",
    tagPrefix: "#",
    recommendedTagsMax: 10,
    algorithmFocus:
      "Instagram Reels: главные сигналы алгоритма — отправки в директ (Shares), сохранения (Saves), время просмотра и скорость реакции на визуально-текстовый хук в первые 1.5 секунды; первая строка подписи должна заставить нажать «ещё».",
  },
};

export const PLATFORM_LIST: PlatformConfig[] = [
  PLATFORMS["youtube-long"],
  PLATFORMS["youtube-shorts"],
  PLATFORMS["instagram-reels"],
];
