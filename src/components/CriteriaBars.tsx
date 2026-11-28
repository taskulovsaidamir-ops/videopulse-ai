"use client";

import type { CriterionScore } from "@/lib/schemas";
import { getScoreTone } from "./RadialGauge";

interface CriteriaBarsProps {
  criteria: CriterionScore[];
}

export function CriteriaBars({ criteria }: CriteriaBarsProps) {
  return (
    <section
      data-testid="criteria-bars"
      className="rounded-2xl border border-[#1f2d3a] bg-[#0f161e] p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-100">
          Детализация по 5 критериям
        </h3>
        <span className="font-mono text-[11px] text-slate-500">0 — 100</span>
      </div>

      <div className="space-y-3.5">
        {criteria.map((item) => {
          const tone = getScoreTone(item.score);
          return (
            <div
              key={item.key}
              data-testid={`criterion-${item.key}`}
              className="rounded-xl border border-[#1a2633] bg-[#131c26] p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">{item.label}</span>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${tone.badge}`}
                >
                  {item.score}
                </span>
              </div>

              {/* Progress Track */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#0b1118]">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${tone.bar} transition-all duration-500`}
                  style={{ width: `${Math.max(2, Math.min(100, item.score))}%` }}
                />
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.comment}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
