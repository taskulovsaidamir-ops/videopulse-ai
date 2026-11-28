import { z } from "zod";

export const PlatformIdSchema = z.enum([
  "youtube-long",
  "youtube-shorts",
  "instagram-reels",
]);

export const EvaluateIdeaRequestSchema = z.object({
  platform: PlatformIdSchema,
  idea: z
    .string()
    .trim()
    .min(10, "Опишите идею подробнее (минимум 10 символов).")
    .max(2000, "Описание идеи не должно превышать 2000 символов."),
  audience: z
    .string()
    .trim()
    .max(300, "Поле аудитории не должно превышать 300 символов.")
    .optional()
    .default(""),
  hook: z
    .string()
    .trim()
    .max(500, "Поле хука не должно превышать 500 символов.")
    .optional()
    .default(""),
  includeRewrite: z.boolean().default(true),
});

export const EvaluateMetadataRequestSchema = z.object({
  platform: PlatformIdSchema,
  title: z
    .string()
    .trim()
    .min(2, "Введите название или первую строку подписи (минимум 2 символа).")
    .max(200, "Название слишком длинное (максимум 200 символов)."),
  description: z
    .string()
    .trim()
    .max(5000, "Описание превышает лимит 5000 символов.")
    .default(""),
  tags: z
    .array(z.string().trim().min(1).max(60))
    .max(30, "Можно указать не более 30 тегов.")
    .default([]),
  ideaContext: z
    .string()
    .trim()
    .max(1000, "Контекст идеи не должен превышать 1000 символов.")
    .optional()
    .default(""),
  includeRewrite: z.boolean().default(true),
});

export const CriterionKeySchema = z.enum([
  "hook_ctr",
  "retention",
  "seo",
  "virality",
  "audience_fit",
]);

export const CriterionScoreSchema = z.object({
  key: CriterionKeySchema,
  label: z.string().min(1),
  score: z.number().min(0).max(100),
  comment: z.string().min(1),
});

export const TitleSuggestionSchema = z.object({
  text: z.string().min(1),
  angle: z.string().min(1),
});

export const RewriteBlockSchema = z.object({
  titles: z.array(TitleSuggestionSchema).min(3).max(5),
  description: z.string().min(1),
  tags: z.array(z.string().min(1)).min(3).max(20),
});

export const VerdictSchema = z.enum([
  "Сильный потенциал",
  "Требует доработки",
  "Высокий риск провала",
]);

export const EvaluationResultSchema = z.object({
  overallScore: z.number().min(0).max(100),
  verdict: VerdictSchema,
  verdictSummary: z.string().min(1),
  criteria: z.array(CriterionScoreSchema).length(5),
  strengths: z.array(z.string().min(1)).min(1).max(5),
  weaknesses: z.array(z.string().min(1)).min(1).max(5),
  actionableFixes: z.array(z.string().min(1)).min(1).max(6),
  rewrites: RewriteBlockSchema.nullable(),
  meta: z.object({
    model: z.string(),
    platform: PlatformIdSchema,
    mode: z.enum(["idea", "metadata"]),
  }),
});

export type EvaluateIdeaRequest = z.infer<typeof EvaluateIdeaRequestSchema>;
export type EvaluateMetadataRequest = z.infer<typeof EvaluateMetadataRequestSchema>;
export type CriterionKey = z.infer<typeof CriterionKeySchema>;
export type CriterionScore = z.infer<typeof CriterionScoreSchema>;
export type RewriteBlock = z.infer<typeof RewriteBlockSchema>;
export type EvaluationResult = z.infer<typeof EvaluationResultSchema>;
