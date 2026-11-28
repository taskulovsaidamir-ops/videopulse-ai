import { GoogleGenAI, ThinkingLevel, Type, type Schema } from "@google/genai";
import { PLATFORMS } from "./platforms";
import {
  EvaluationResultSchema,
  type EvaluateIdeaRequest,
  type EvaluateMetadataRequest,
  type EvaluationResult,
} from "./schemas";

export const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
export const DEFAULT_FALLBACK_MODEL = "gemini-3.1-flash-lite";
export const DEFAULT_THINKING_LEVEL = ThinkingLevel.MEDIUM;
const PRIMARY_TIMEOUT_MS = 22_000;
const FALLBACK_TIMEOUT_MS = 20_000;

function resolveThinkingLevel(raw?: string): ThinkingLevel {
  const normalized = raw?.trim().toUpperCase();
  if (normalized === "LOW") return ThinkingLevel.LOW;
  if (normalized === "HIGH") return ThinkingLevel.HIGH;
  return ThinkingLevel.MEDIUM;
}

function isRetryableOverloadError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("503") ||
    lower.includes("unavailable") ||
    lower.includes("high demand") ||
    lower.includes("overloaded") ||
    lower.includes("429") ||
    lower.includes("resource_exhausted") ||
    lower.includes("timeout") ||
    lower.includes("timed out")
  );
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s (${label})`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export class MissingApiKeyError extends Error {
  constructor() {
    super(
      "Серверный ключ GEMINI_API_KEY не настроен. Добавьте GEMINI_API_KEY в .env.local (или Environment Variables в Vercel) и перезапустите сервер."
    );
    this.name = "MissingApiKeyError";
  }
}

export class GeminiApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiApiError";
  }
}

function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new MissingApiKeyError();
  }
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL?.trim() || DEFAULT_FALLBACK_MODEL;
  const thinkingLevel = resolveThinkingLevel(process.env.GEMINI_THINKING_LEVEL);
  return { apiKey, model, fallbackModel, thinkingLevel };
}

function buildResponseSchema(includeRewrite: boolean): Schema {
  const properties: Record<string, Schema> = {
    overallScore: {
      type: Type.INTEGER,
      description: "Итоговый взвешенный балл от 0 до 100 (целое число).",
    },
    verdict: {
      type: Type.STRING,
      enum: ["Сильный потенциал", "Требует доработки", "Высокий риск провала"],
      description: "Честный вердикт без лести.",
    },
    verdictSummary: {
      type: Type.STRING,
      description: "Краткий и прямой вывод на 1–2 предложения на русском языке.",
    },
    criteria: {
      type: Type.ARRAY,
      description:
        "Ровно 5 критериев оценки: hook_ctr, retention, seo, virality, audience_fit.",
      items: {
        type: Type.OBJECT,
        properties: {
          key: {
            type: Type.STRING,
            enum: ["hook_ctr", "retention", "seo", "virality", "audience_fit"],
          },
          label: {
            type: Type.STRING,
            description:
              "Русское название: Хук / CTR, Удержание, SEO / Поиск, Виральность, Релевантность ЦА.",
          },
          score: {
            type: Type.INTEGER,
            description: "Балл критерия от 0 до 100.",
          },
          comment: {
            type: Type.STRING,
            description: "Конкретный и честный комментарий по критерию (1–2 предложения).",
          },
        },
        required: ["key", "label", "score", "comment"],
      },
    },
    strengths: {
      type: Type.ARRAY,
      description: "2–3 реальные сильные стороны (без воды).",
      items: { type: Type.STRING },
    },
    weaknesses: {
      type: Type.ARRAY,
      description: "2–4 честных слабых места и риска.",
      items: { type: Type.STRING },
    },
    actionableFixes: {
      type: Type.ARRAY,
      description: "3–5 конкретных правок, которые нужно сделать прямо сейчас.",
      items: { type: Type.STRING },
    },
  };

  const required = [
    "overallScore",
    "verdict",
    "verdictSummary",
    "criteria",
    "strengths",
    "weaknesses",
    "actionableFixes",
  ];

  if (includeRewrite) {
    properties.rewrites = {
      type: Type.OBJECT,
      description:
        "Улучшенные варианты упаковки для копирования в 1 клик. ВАЖНО: сами тексты titles[].text, description и tags должны быть строго на языке исходного контента пользователя!",
      properties: {
        titles: {
          type: Type.ARRAY,
          description:
            "От 3 до 5 сильных вариантов названия/хук-строки строго на языке исходного контента пользователя.",
          items: {
            type: Type.OBJECT,
            properties: {
              text: {
                type: Type.STRING,
                description:
                  "Готовый текст заголовка строго на том же языке, на котором написан исходный заголовок/идея пользователя (НЕ переводи на русский, если исходник на английском или другом языке).",
              },
              angle: {
                type: Type.STRING,
                description:
                  "Короткая метка триггера на русском языке (например: Контраст, Любопытство, SEO-запрос, Боль ЦА).",
              },
            },
            required: ["text", "angle"],
          },
        },
        description: {
          type: Type.STRING,
          description:
            "Готовое оптимизированное описание / подпись под выбранную платформу строго на языке исходного контента пользователя.",
        },
        tags: {
          type: Type.ARRAY,
          description:
            "Список из 6–12 релевантных тегов или хэштегов без символа # строго на языке исходного контента пользователя.",
          items: { type: Type.STRING },
        },
      },
      required: ["titles", "description", "tags"],
    };
    required.push("rewrites");
  }

  return {
    type: Type.OBJECT,
    properties,
    required,
  };
}

function buildSystemInstruction(platformId: keyof typeof PLATFORMS, includeRewrite: boolean): string {
  const platform = PLATFORMS[platformId];
  return [
    "Ты — опытный контент-продюсер, YouTube/Reels-стратег и строгий, честный аналитик.",
    `Целевая платформа: ${platform.name} (${platform.aspectLabel}).`,
    `Алгоритмический фокус платформы: ${platform.algorithmFocus}`,
    `Лимиты платформы: заголовок оптимально до ${platform.titleOptimal} симв. (макс ${platform.titleMax}), описание до ${platform.descriptionMax} симв., рекомендуемо до ${platform.recommendedTagsMax} тегов/хэштегов.`,
    "",
    "Правила оценивания:",
    "1. Разбор, комментарии по критериям, вердикт, сильные/слабые стороны, правки и метки триггеров (angle) пиши на русском языке — кратко, профессионально и по делу.",
    "2. ЗАПРЕЩЕНО льстить и завышать оценки. Используй всю шкалу 0–100 честно: слабые/банальные идеи получают 25–48, средние — 50–72, действительно сильные и продуманные — 75–92, выше 93 — редкость.",
    "3. Вердикт должен строго соответствовать overallScore: >= 75 → 'Сильный потенциал', 50–74 → 'Требует доработки', < 50 → 'Высокий риск провала'.",
    "4. Верни ровно 5 критериев в порядке: hook_ctr ('Хук / CTR'), retention ('Удержание'), seo ('SEO / Поиск'), virality ('Виральность'), audience_fit ('Релевантность ЦА').",
    "5. Все правки в actionableFixes должны быть конкретными действиями, а не общими советами вроде «сделайте лучше».",
    includeRewrite
      ? "6. ЯЗЫК РЕРАЙТА (КРИТИЧНО): в блоке rewrites все тексты для публикации (titles[].text, description, tags) пиши СТРОГО НА ТОМ ЖЕ ЯЗЫКЕ, на котором написан исходный заголовок/идея пользователя! Например, если пользователь ввёл название на английском ('Roblox GTA 6'), то ВСЕ улучшенные заголовки, описание и теги ОБЯЗАНЫ быть на английском (НЕ переводи их на русский). Если исходник на русском — пиши на русском; если на другом языке — на том же языке. Предложи 3–5 разноплановых заголовков, готовое описание и 6–12 точных тегов без #."
      : "6. Пользователь выбрал режим «Только честная критика и баллы» — НЕ переписывай тексты и НЕ добавляй блок rewrites.",
  ].join("\n");
}

function normalizeCriteria(
  raw: Array<{ key: string; label: string; score: number; comment: string }>
) {
  const expectedOrder = [
    { key: "hook_ctr", label: "Хук / CTR" },
    { key: "retention", label: "Удержание" },
    { key: "seo", label: "SEO / Поиск" },
    { key: "virality", label: "Виральность" },
    { key: "audience_fit", label: "Релевантность ЦА" },
  ] as const;

  const byKey = new Map(raw.map((item) => [item.key, item]));

  return expectedOrder.map(({ key, label }) => {
    const found = byKey.get(key);
    const clampedScore = Math.max(0, Math.min(100, Math.round(found?.score ?? 50)));
    return {
      key,
      label,
      score: clampedScore,
      comment: found?.comment?.trim() || "Недостаточно данных для детальной оценки этого критерия.",
    };
  });
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function deriveVerdict(score: number): EvaluationResult["verdict"] {
  if (score >= 75) return "Сильный потенциал";
  if (score >= 50) return "Требует доработки";
  return "Высокий риск провала";
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim());
    }
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new GeminiApiError("Модель вернула некорректный JSON. Повторите попытку.");
  }
}

async function runEvaluation(params: {
  platform: keyof typeof PLATFORMS;
  mode: "idea" | "metadata";
  includeRewrite: boolean;
  userPrompt: string;
}): Promise<EvaluationResult> {
  const { apiKey, model, fallbackModel, thinkingLevel } = getGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = buildSystemInstruction(params.platform, params.includeRewrite);
  const responseSchema = buildResponseSchema(params.includeRewrite);

  let rawText: string | undefined;
  let usedModelLabel = `${model} (${thinkingLevel.toLowerCase()})`;

  async function callModel(targetModel: string, useThinking: boolean, timeoutMs: number) {
    const response = await withTimeout(
      ai.models.generateContent({
        model: targetModel,
        contents: params.userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema,
          ...(useThinking ? { thinkingConfig: { thinkingLevel } } : {}),
          temperature: 0.4,
        },
      }),
      timeoutMs,
      targetModel
    );
    return response.text;
  }

  try {
    rawText = await callModel(model, model.includes("3.8"), PRIMARY_TIMEOUT_MS);
  } catch (primaryErr) {
    const primaryMessage =
      primaryErr instanceof Error
        ? primaryErr.message
        : "Неизвестная ошибка при обращении к Gemini API.";

    if (fallbackModel && fallbackModel !== model && isRetryableOverloadError(primaryMessage)) {
      try {
        rawText = await callModel(fallbackModel, false, FALLBACK_TIMEOUT_MS);
        usedModelLabel = `${fallbackModel} (fallback)`;
      } catch (fallbackErr) {
        const fallbackMessage =
          fallbackErr instanceof Error ? fallbackErr.message : primaryMessage;
        throw new GeminiApiError(
          `Модель ${model} временно перегружена, а резервная ${fallbackModel} не ответила: ${fallbackMessage}`
        );
      }
    } else {
      throw new GeminiApiError(`Ошибка Gemini API (${model}): ${primaryMessage}`);
    }
  }

  if (!rawText) {
    throw new GeminiApiError("Gemini API вернул пустой ответ. Попробуйте повторить запрос.");
  }

  const parsed = extractJsonObject(rawText) as Record<string, unknown>;
  const overallScore = clampScore(Number(parsed.overallScore ?? 50));
  const rawCriteria = Array.isArray(parsed.criteria)
    ? (parsed.criteria as Array<{ key: string; label: string; score: number; comment: string }>)
    : [];

  const normalizedRewrites =
    params.includeRewrite && parsed.rewrites && typeof parsed.rewrites === "object"
      ? {
          titles: Array.isArray((parsed.rewrites as Record<string, unknown>).titles)
            ? ((parsed.rewrites as Record<string, unknown>).titles as Array<{
                text: string;
                angle: string;
              }>).slice(0, 5)
            : [],
          description: String((parsed.rewrites as Record<string, unknown>).description ?? "").trim(),
          tags: Array.isArray((parsed.rewrites as Record<string, unknown>).tags)
            ? ((parsed.rewrites as Record<string, unknown>).tags as string[])
                .map((tag) => String(tag).replace(/^#+/, "").trim())
                .filter(Boolean)
                .slice(0, 20)
            : [],
        }
      : null;

  const candidate = {
    overallScore,
    verdict: deriveVerdict(overallScore),
    verdictSummary: String(parsed.verdictSummary ?? "").trim(),
    criteria: normalizeCriteria(rawCriteria),
    strengths: Array.isArray(parsed.strengths)
      ? (parsed.strengths as string[]).map((s) => String(s).trim()).filter(Boolean).slice(0, 5)
      : ["Есть базовая тема для дальнейшей проработки."],
    weaknesses: Array.isArray(parsed.weaknesses)
      ? (parsed.weaknesses as string[]).map((s) => String(s).trim()).filter(Boolean).slice(0, 5)
      : ["Требуется более чёткий конфликт или обещание ценности."],
    actionableFixes: Array.isArray(parsed.actionableFixes)
      ? (parsed.actionableFixes as string[])
          .map((s) => String(s).trim())
          .filter(Boolean)
          .slice(0, 6)
      : ["Сформулируйте конкретный результат для зрителя в первых 5 секундах."],
    rewrites: normalizedRewrites,
    meta: {
      model: usedModelLabel,
      platform: params.platform,
      mode: params.mode,
    },
  };

  return EvaluationResultSchema.parse(candidate);
}

export async function evaluateIdeaWithGemini(
  input: EvaluateIdeaRequest
): Promise<EvaluationResult> {
  const platform = PLATFORMS[input.platform];
  const prompt = [
    `Задача: провести строгую оценку ИДЕИ нового видеоролика для платформы ${platform.name}.`,
    "",
    `Идея ролика:\n${input.idea}`,
    input.audience ? `\nЦелевая аудитория и ниша:\n${input.audience}` : "",
    input.hook ? `\nПланируемый хук / первые секунды:\n${input.hook}` : "",
    "",
    "Оцени потенциал идеи до старта съёмок. Укажи, где зритель может уйти, насколько тема кликабельна, и дай конкретные правки.",
  ]
    .filter(Boolean)
    .join("\n");

  return runEvaluation({
    platform: input.platform,
    mode: "idea",
    includeRewrite: input.includeRewrite,
    userPrompt: prompt,
  });
}

export async function evaluateMetadataWithGemini(
  input: EvaluateMetadataRequest
): Promise<EvaluationResult> {
  const platform = PLATFORMS[input.platform];
  const prompt = [
    `Задача: провести строгий аудит УПАКОВКИ (название, описание, теги) ролика для платформы ${platform.name}.`,
    "",
    `Название / первая строка (${input.title.length} симв., оптимально до ${platform.titleOptimal}, макс ${platform.titleMax}):\n${input.title}`,
    "",
    `Описание / подпись (${input.description.length} симв., макс ${platform.descriptionMax}):\n${input.description || "(не заполнено)"}`,
    "",
    `Теги / хэштеги (${input.tags.length} шт.):\n${input.tags.length > 0 ? input.tags.join(", ") : "(не указаны)"}`,
    input.ideaContext ? `\nКонтекст / суть самого ролика:\n${input.ideaContext}` : "",
    "",
    "Проверь обрезку заголовка в ленте, силу CTR-триггеров, качество первых строк описания, релевантность тегов и поисковый потенциал.",
  ]
    .filter(Boolean)
    .join("\n");

  return runEvaluation({
    platform: input.platform,
    mode: "metadata",
    includeRewrite: input.includeRewrite,
    userPrompt: prompt,
  });
}
