"use client";

import type { FormEvent } from "react";
import { Lightbulb, RotateCcw, Sparkles, Wand2, X } from "lucide-react";
import type { PlatformConfig } from "@/lib/platforms";
import { FeedPreviewCard } from "./FeedPreviewCard";
import { TagChipsInput } from "./TagChipsInput";

export interface MetadataFormValues {
  title: string;
  description: string;
  tags: string[];
  ideaContext: string;
  includeRewrite: boolean;
}

interface MetadataFormProps {
  values: MetadataFormValues;
  platform: PlatformConfig;
  isLoading: boolean;
  onChange: (next: MetadataFormValues) => void;
  onInsertExample: () => void;
  onReset: () => void;
  onSubmit: () => void;
}

export function MetadataForm({
  values,
  platform,
  isLoading,
  onChange,
  onInsertExample,
  onReset,
  onSubmit,
}: MetadataFormProps) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit();
  }

  const titleLen = values.title.length;
  const descLen = values.description.length;
  const isTitleOverMax = titleLen > platform.titleMax;
  const isTitleOverOptimal = titleLen > platform.titleOptimal && !isTitleOverMax;
  const isDescOverMax = descLen > platform.descriptionMax;
  const canSubmit = values.title.trim().length >= 2 && !isLoading;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="metadata-form">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Упаковка и метаданные ({platform.shortName})
          </h2>
          <p className="text-xs text-slate-400">
            Проверка заголовка, описания и тегов под алгоритмы платформы
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="insert-metadata-example"
            onClick={onInsertExample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Вставить пример</span>
          </button>
          <button
            type="button"
            data-testid="reset-metadata-form"
            onClick={onReset}
            title="Очистить поля"
            className="inline-flex items-center gap-1 rounded-lg border border-[#1f2d3a] bg-[#141d27] px-2.5 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:border-[#2b3d4f] hover:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Очистить</span>
          </button>
        </div>
      </div>

      {/* Transferred Idea Context banner */}
      {values.ideaContext.trim().length > 0 && (
        <div
          data-testid="transferred-idea-context"
          className="flex items-start justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/8 px-3.5 py-2.5"
        >
          <div className="flex items-start gap-2 min-w-0">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                Контекст идеи привязан
              </p>
              <p className="line-clamp-2 text-xs text-slate-300">{values.ideaContext}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Убрать контекст идеи"
            onClick={() => onChange({ ...values, ideaContext: "" })}
            className="rounded p-1 text-slate-400 transition-colors hover:bg-[#192431] hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Title Input */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="metadata-title" className="text-xs font-medium text-slate-300">
            {platform.titleLabel} <span className="text-emerald-400">*</span>
          </label>
          <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] ${
                isTitleOverMax
                  ? "bg-rose-500/15 text-rose-300"
                  : isTitleOverOptimal
                    ? "bg-amber-500/15 text-amber-300"
                    : "bg-emerald-500/10 text-emerald-300"
              }`}
            >
              {isTitleOverMax
                ? "Превышен лимит"
                : isTitleOverOptimal
                  ? `Длиннее оптимума (${platform.titleOptimal})`
                  : `Оптимально ≤ ${platform.titleOptimal}`}
            </span>
            <span
              data-testid="title-char-counter"
              className={
                isTitleOverMax
                  ? "text-rose-400"
                  : isTitleOverOptimal
                    ? "text-amber-400"
                    : "text-slate-400"
              }
            >
              {titleLen} / {platform.titleMax}
            </span>
          </div>
        </div>

        <input
          id="metadata-title"
          data-testid="metadata-title-input"
          type="text"
          maxLength={200}
          value={values.title}
          onChange={(e) => onChange({ ...values, title: e.target.value })}
          placeholder={platform.titlePlaceholder}
          className="w-full rounded-xl border border-[#1f2d3a] bg-[#141d27] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-colors focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/30 focus:outline-none"
        />
      </div>

      {/* Description Input */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="metadata-description" className="text-xs font-medium text-slate-300">
            {platform.descriptionLabel}
          </label>
          <span
            data-testid="description-char-counter"
            className={`font-mono text-xs tabular-nums ${
              isDescOverMax ? "text-rose-400" : "text-slate-400"
            }`}
          >
            {descLen} / {platform.descriptionMax}
          </span>
        </div>
        <textarea
          id="metadata-description"
          data-testid="metadata-description-input"
          rows={4}
          maxLength={5000}
          value={values.description}
          onChange={(e) => onChange({ ...values, description: e.target.value })}
          placeholder={platform.descriptionPlaceholder}
          className="w-full resize-y rounded-xl border border-[#1f2d3a] bg-[#141d27] px-3.5 py-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 transition-colors focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/30 focus:outline-none"
        />
      </div>

      {/* Tag Chips Input */}
      <TagChipsInput
        tags={values.tags}
        onChange={(nextTags) => onChange({ ...values, tags: nextTags })}
        platform={platform}
      />

      {/* Compact Live Feed Preview */}
      <FeedPreviewCard
        platform={platform}
        title={values.title}
        description={values.description}
        tags={values.tags}
      />

      {/* Rewrite Mode Toggle */}
      <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-[#1f2d3a] bg-[#0c1219] p-3.5 transition-colors hover:border-[#2b3d4f]">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-slate-200">
            Авто-генерация улучшенных вариантов (AI Rewrite)
          </p>
          <p className="text-[11px] leading-relaxed text-slate-400">
            {values.includeRewrite
              ? "Включено: честная критика + 3–5 новых заголовков, переписанное описание и теги."
              : "Выключено: только строгий аудит и баллы без автоматического переписывания."}
          </p>
        </div>
        <div className="relative mt-0.5 shrink-0">
          <input
            type="checkbox"
            data-testid="metadata-rewrite-toggle"
            checked={values.includeRewrite}
            onChange={(e) => onChange({ ...values, includeRewrite: e.target.checked })}
            className="peer sr-only"
          />
          <div className="h-5 w-9 rounded-full bg-[#243242] transition-colors peer-checked:bg-emerald-500" />
          <div className="pointer-events-none absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
        </div>
      </label>

      {/* Submit */}
      <button
        type="submit"
        data-testid="submit-metadata"
        disabled={!canSubmit}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.22)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Sparkles className="h-4 w-4" />
        <span>{isLoading ? "Идёт аудит упаковки..." : "Оценить название, описание и теги"}</span>
      </button>
    </form>
  );
}
