"use client";

import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ListChecks,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import type { PlatformConfig } from "@/lib/platforms";
import type { EvaluationResult, RewriteBlock } from "@/lib/schemas";
import { AnalysisSkeleton } from "./AnalysisSkeleton";
import { CriteriaBars } from "./CriteriaBars";
import { getScoreTone, RadialGauge } from "./RadialGauge";
import { RewriteSection } from "./RewriteSection";

interface EvaluationDashboardProps {
  result: EvaluationResult | null;
  isLoading: boolean;
  error: string | null;
  platform: PlatformConfig;
  activeTab: "idea" | "metadata";
  onRetry: () => void;
  onTransferIdeaToMetadata: () => void;
  onApplyAllToMetadata: (rewrites: RewriteBlock) => void;
  onApplyTitleToMetadata: (title: string) => void;
}

export function EvaluationDashboard({
  result,
  isLoading,
  error,
  platform,
  activeTab,
  onRetry,
  onTransferIdeaToMetadata,
  onApplyAllToMetadata,
  onApplyTitleToMetadata,
}: EvaluationDashboardProps) {
  if (isLoading) {
    return <AnalysisSkeleton />;
  }

  if (error) {
    return (
      <div
        data-testid="evaluation-error"
        role="alert"
        className="rounded-2xl border border-rose-500/35 bg-rose-500/8 p-5"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-rose-200">
                Не удалось выполнить оценку
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-rose-200/85">{error}</p>
            </div>
            <button
              type="button"
              data-testid="retry-evaluation-btn"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-100 transition-colors hover:bg-rose-500/25"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Повторить анализ</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div
        data-testid="evaluation-empty-state"
        className="flex min-h-[460px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#243445] bg-[#0f161e]/75 p-8 text-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
          <BarChart3 className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-100">
          Дашборд оценки готов к работе
        </h3>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
          {activeTab === "idea"
            ? "Опишите идею ролика слева или нажмите «Вставить пример» — ИИ оценит потенциал по 5 метрикам (0–100), честно укажет слабые места и предложит конкретные правки."
            : "Введите название, описание и теги слева — ИИ проверит CTR, обрезку в ленте, SEO-потенциал и предложит усиленные варианты упаковки."}
        </p>

        <div className="mt-6 grid w-full max-w-md grid-cols-2 gap-2.5 text-left sm:grid-cols-3">
          {[
            "Хук / CTR",
            "Удержание",
            "SEO / Поиск",
            "Виральность",
            "Релевантность ЦА",
            "Честные правки",
          ].map((metric) => (
            <div
              key={metric}
              className="flex items-center gap-1.5 rounded-xl border border-[#1f2d3a] bg-[#131c26] px-3 py-2 text-[11px] font-medium text-slate-300"
            >
              <TrendingUp className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span className="truncate">{metric}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const tone = getScoreTone(result.overallScore);

  return (
    <div data-testid="evaluation-result" className="space-y-4">
      {/* Hero Summary Card */}
      <section className="rounded-2xl border border-[#1f2d3a] bg-[#0f161e] p-5">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <RadialGauge score={result.overallScore} />

          <div className="min-w-0 flex-1 space-y-2.5 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span
                data-testid="verdict-badge"
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${tone.badge}`}
              >
                {result.verdict}
              </span>
              <span className="rounded-full border border-[#243445] bg-[#141d27] px-2.5 py-1 font-mono text-[11px] text-slate-400">
                {result.meta.model}
              </span>
              <span className="rounded-full border border-[#243445] bg-[#141d27] px-2.5 py-1 font-mono text-[11px] text-slate-400">
                {platform.shortName}
              </span>
            </div>

            <p
              data-testid="verdict-summary"
              className="text-sm leading-relaxed text-slate-200"
            >
              {result.verdictSummary}
            </p>

            {result.meta.mode === "idea" && (
              <div className="pt-1">
                <button
                  type="button"
                  data-testid="result-transfer-to-metadata-btn"
                  onClick={onTransferIdeaToMetadata}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
                >
                  <span>Перейти к оценке метаданных с этой идеей</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5 Criteria Bars */}
      <CriteriaBars criteria={result.criteria} />

      {/* Honest Critique: Strengths + Weaknesses + Actionable Fixes */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Strengths */}
        <div
          data-testid="strengths-card"
          className="rounded-2xl border border-[#1f2d3a] bg-[#0f161e] p-4"
        >
          <div className="mb-3 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Сильные стороны
            </h3>
          </div>
          <ul className="space-y-2">
            {result.strengths.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div
          data-testid="weaknesses-card"
          className="rounded-2xl border border-[#1f2d3a] bg-[#0f161e] p-4"
        >
          <div className="mb-3 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-300">
              Честная критика и риски
            </h3>
          </div>
          <ul className="space-y-2">
            {result.weaknesses.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Actionable Fixes */}
      <section
        data-testid="actionable-fixes-card"
        className="rounded-2xl border border-[#1f2d3a] bg-[#0f161e] p-4 sm:p-5"
      >
        <div className="mb-3 flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-lime-400" />
          <h3 className="text-sm font-semibold text-slate-100">
            Конкретные правки («Что исправить прямо сейчас»)
          </h3>
        </div>
        <ol className="space-y-2.5">
          {result.actionableFixes.map((fix, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-xl border border-[#1a2633] bg-[#131c26] p-3 text-xs leading-relaxed text-slate-200"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-lime-500/15 font-mono text-[11px] font-bold text-lime-300">
                {idx + 1}
              </span>
              <span>{fix}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Optional AI Rewrites */}
      {result.rewrites ? (
        <RewriteSection
          rewrites={result.rewrites}
          platform={platform}
          mode={result.meta.mode}
          onApplyAllToMetadata={onApplyAllToMetadata}
          onApplyTitleToMetadata={onApplyTitleToMetadata}
        />
      ) : (
        <div
          data-testid="critique-only-notice"
          className="rounded-xl border border-[#1f2d3a] bg-[#0c1219] px-4 py-3 text-xs text-slate-400"
        >
          Активен режим «Только честная критика и баллы». Включите тумблер AI Rewrite слева, чтобы
          сгенерировать улучшенные варианты названия, описания и тегов.
        </div>
      )}
    </div>
  );
}
