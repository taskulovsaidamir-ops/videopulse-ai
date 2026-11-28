"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const ANALYSIS_STEPS = [
  "Анализирую хук и кликабельность (CTR)...",
  "Оцениваю потенциал удержания зрителей...",
  "Проверяю SEO, ключи и алгоритмические сигналы...",
  "Ищу слабые места и формирую конкретные правки...",
];

export function AnalysisSkeleton() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % ANALYSIS_STEPS.length);
    }, 1250);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div data-testid="analysis-skeleton" className="space-y-4">
      {/* Live step status banner */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/8 px-4 py-3.5">
        <div className="flex items-center gap-3">
          <Loader2 className="h-4.5 w-4.5 animate-spin text-emerald-400" />
          <div>
            <p
              data-testid="analysis-step-status"
              className="text-sm font-medium text-emerald-200"
            >
              {ANALYSIS_STEPS[stepIndex]}
            </p>
            <p className="font-mono text-[11px] text-slate-400">
              Gemini 3.8 Flash (Medium) • Шаг {stepIndex + 1} из {ANALYSIS_STEPS.length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {ANALYSIS_STEPS.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === stepIndex ? "w-5 bg-lime-400" : "w-1.5 bg-[#233242]"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Hero gauge skeleton */}
      <div className="flex flex-col items-center gap-5 rounded-2xl border border-[#1f2d3a] bg-[#0f161e] p-5 sm:flex-row">
        <div className="skeleton-shimmer h-32 w-32 shrink-0 rounded-full" />
        <div className="w-full space-y-3">
          <div className="skeleton-shimmer h-5 w-40 rounded-lg" />
          <div className="skeleton-shimmer h-4 w-full rounded-md" />
          <div className="skeleton-shimmer h-4 w-4/5 rounded-md" />
        </div>
      </div>

      {/* Criteria bars skeleton */}
      <div className="space-y-3 rounded-2xl border border-[#1f2d3a] bg-[#0f161e] p-5">
        <div className="skeleton-shimmer h-4 w-44 rounded-md" />
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="space-y-2 rounded-xl border border-[#1a2633] bg-[#131c26] p-3">
            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-3.5 w-28 rounded" />
              <div className="skeleton-shimmer h-4 w-10 rounded" />
            </div>
            <div className="skeleton-shimmer h-2 w-full rounded-full" />
            <div className="skeleton-shimmer h-3 w-3/4 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
