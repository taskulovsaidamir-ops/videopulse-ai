"use client";

import type { FormEvent } from "react";
import {
  ArrowRight,
  RotateCcw,
  Sparkles,
  Wand2,
} from "lucide-react";
import type { PlatformConfig } from "@/lib/platforms";

export interface IdeaFormValues {
  idea: string;
  audience: string;
  hook: string;
  includeRewrite: boolean;
}

interface IdeaFormProps {
  values: IdeaFormValues;
  platform: PlatformConfig;
  isLoading: boolean;
  onChange: (next: IdeaFormValues) => void;
  onInsertExample: () => void;
  onReset: () => void;
  onSubmit: () => void;
  onTransferToMetadata: () => void;
}

export function IdeaForm({
  values,
  platform,
  isLoading,
  onChange,
  onInsertExample,
  onReset,
  onSubmit,
  onTransferToMetadata,
}: IdeaFormProps) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit();
  }

  const isIdeaValid = values.idea.trim().length >= 10;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="idea-form">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Идея ролика для {platform.name}
          </h2>
          <p className="text-xs text-slate-400">{platform.tagline}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="insert-idea-example"
            onClick={onInsertExample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Вставить пример</span>
          </button>
          <button
            type="button"
            data-testid="reset-idea-form"
            onClick={onReset}
            title="Очистить поля"
            className="inline-flex items-center gap-1 rounded-lg border border-[#1f2d3a] bg-[#141d27] px-2.5 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:border-[#2b3d4f] hover:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Очистить</span>
          </button>
        </div>
      </div>

      {/* Idea textarea */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="idea-textarea" className="text-xs font-medium text-slate-300">
            Суть идеи и сценария <span className="text-emerald-400">*</span>
          </label>
          <span
            data-testid="idea-char-counter"
            className={`font-mono text-xs tabular-nums ${
              values.idea.length > 2000 ? "text-rose-400" : "text-slate-400"
            }`}
          >
            {values.idea.length} / 2000
          </span>
        </div>
        <textarea
          id="idea-textarea"
          data-testid="idea-input"
          rows={5}
          maxLength={2000}
          value={values.idea}
          onChange={(e) => onChange({ ...values, idea: e.target.value })}
          placeholder="Опишите концепцию ролика, главный конфликт/интригу и что зритель получит в конце..."
          className="w-full resize-y rounded-xl border border-[#1f2d3a] bg-[#141d27] px-3.5 py-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 transition-colors focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/30 focus:outline-none"
        />
      </div>

      {/* Audience */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="audience-input" className="text-xs font-medium text-slate-300">
            Целевая аудитория и ниша{" "}
            <span className="font-normal text-slate-500">(опционально)</span>
          </label>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {values.audience.length} / 300
          </span>
        </div>
        <input
          id="audience-input"
          data-testid="audience-input"
          type="text"
          maxLength={300}
          value={values.audience}
          onChange={(e) => onChange({ ...values, audience: e.target.value })}
          placeholder="Например: начинающие YouTube-блогеры, IT-специалисты, предприниматели"
          className="w-full rounded-xl border border-[#1f2d3a] bg-[#141d27] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-colors focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/30 focus:outline-none"
        />
      </div>

      {/* Hook */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="hook-input" className="text-xs font-medium text-slate-300">
            Планируемый хук / первые секунды{" "}
            <span className="font-normal text-slate-500">(опционально)</span>
          </label>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {values.hook.length} / 500
          </span>
        </div>
        <textarea
          id="hook-input"
          data-testid="hook-input"
          rows={2}
          maxLength={500}
          value={values.hook}
          onChange={(e) => onChange({ ...values, hook: e.target.value })}
          placeholder="Что зритель увидит и услышит в первые 3–10 секунд ролика?"
          className="w-full resize-none rounded-xl border border-[#1f2d3a] bg-[#141d27] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-colors focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/30 focus:outline-none"
        />
      </div>

      {/* Rewrite Mode Toggle */}
      <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-[#1f2d3a] bg-[#0c1219] p-3.5 transition-colors hover:border-[#2b3d4f]">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-slate-200">
            Авто-генерация улучшенных вариантов (AI Rewrite)
          </p>
          <p className="text-[11px] leading-relaxed text-slate-400">
            {values.includeRewrite
              ? "Включено: честная критика + 3–5 заголовков, описание и теги с копированием в 1 клик."
              : "Выключено: только строгая честная критика, баллы и конкретные правки без переписывания."}
          </p>
        </div>
        <div className="relative mt-0.5 shrink-0">
          <input
            type="checkbox"
            data-testid="idea-rewrite-toggle"
            checked={values.includeRewrite}
            onChange={(e) => onChange({ ...values, includeRewrite: e.target.checked })}
            className="peer sr-only"
          />
          <div className="h-5 w-9 rounded-full bg-[#243242] transition-colors peer-checked:bg-emerald-500" />
          <div className="pointer-events-none absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
        </div>
      </label>

      {/* Actions */}
      <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
        <button
          type="submit"
          data-testid="submit-idea"
          disabled={!isIdeaValid || isLoading}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.22)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Sparkles className="h-4 w-4" />
          <span>{isLoading ? "Идёт анализ идеи..." : "Оценить идею ролика"}</span>
        </button>

        {values.idea.trim().length > 0 && (
          <button
            type="button"
            data-testid="transfer-idea-context-btn"
            onClick={onTransferToMetadata}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2b3d4f] bg-[#141d27] px-4 py-3 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
          >
            <span>К метаданным</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </form>
  );
}
