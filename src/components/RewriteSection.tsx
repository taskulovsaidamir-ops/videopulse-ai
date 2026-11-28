"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Sparkles } from "lucide-react";
import type { PlatformConfig } from "@/lib/platforms";
import type { RewriteBlock } from "@/lib/schemas";

interface RewriteSectionProps {
  rewrites: RewriteBlock;
  platform: PlatformConfig;
  mode: "idea" | "metadata";
  onApplyAllToMetadata: (rewrites: RewriteBlock) => void;
  onApplyTitleToMetadata: (title: string) => void;
}

export function RewriteSection({
  rewrites,
  platform,
  mode,
  onApplyAllToMetadata,
  onApplyTitleToMetadata,
}: RewriteSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copyText(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback when clipboard permission is unavailable
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  }

  const formattedTagsForCopy = rewrites.tags
    .map((tag) => `${platform.tagPrefix}${tag}`)
    .join(platform.tagPrefix === "#" ? " " : ", ");

  return (
    <section
      data-testid="rewrite-section"
      className="rounded-2xl border border-emerald-500/25 bg-gradient-to-b from-[#0f1b19] to-[#0f161e] p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Улучшенные варианты (AI Rewrite)
            </h3>
            <p className="text-[11px] text-slate-400">
              Копирование в 1 клик или мгновенный перенос в редактор метаданных
            </p>
          </div>
        </div>

        <button
          type="button"
          data-testid="apply-all-rewrites-btn"
          onClick={() => onApplyAllToMetadata(rewrites)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/22"
        >
          <span>
            {mode === "idea"
              ? "Перенести всё в метаданные"
              : "Подставить в форму"}
          </span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Title Variants */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-300">
          Варианты названия ({rewrites.titles.length})
        </p>
        <div className="space-y-2">
          {rewrites.titles.map((item, idx) => {
            const copyKey = `title-${idx}`;
            const isCopied = copiedId === copyKey;
            return (
              <div
                key={`${item.text}-${idx}`}
                data-testid={`rewrite-title-${idx}`}
                className="flex flex-col gap-2 rounded-xl border border-[#1f2d3a] bg-[#131c26] p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-medium text-slate-100">{item.text}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-lime-500/12 px-1.5 py-0.5 text-[10px] font-medium text-lime-300">
                      {item.angle}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {item.text.length} симв.
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    data-testid={`copy-title-${idx}`}
                    onClick={() => copyText(copyKey, item.text)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#2b3d4f] bg-[#192431] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Скопировано</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Копировать</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    title="Подставить этот заголовок в оценку метаданных"
                    onClick={() => onApplyTitleToMetadata(item.text)}
                    className="inline-flex items-center rounded-lg border border-[#2b3d4f] bg-[#192431] p-1.5 text-slate-300 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Optimized Description */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-300">
            Оптимизированное описание
          </p>
          <button
            type="button"
            data-testid="copy-description-btn"
            onClick={() => copyText("description", rewrites.description)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#2b3d4f] bg-[#192431] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
          >
            {copiedId === "description" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Скопировано</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Копировать описание</span>
              </>
            )}
          </button>
        </div>
        <div className="rounded-xl border border-[#1f2d3a] bg-[#131c26] p-3 text-xs leading-relaxed whitespace-pre-line text-slate-200">
          {rewrites.description}
        </div>
      </div>

      {/* Optimized Tags */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-300">
            Рекомендуемые теги ({rewrites.tags.length})
          </p>
          <button
            type="button"
            data-testid="copy-tags-btn"
            onClick={() => copyText("tags", formattedTagsForCopy)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#2b3d4f] bg-[#192431] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
          >
            {copiedId === "tags" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Скопировано</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Копировать теги</span>
              </>
            )}
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#1f2d3a] bg-[#131c26] p-3">
          {rewrites.tags.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-200"
            >
              {platform.tagPrefix}
              {tag}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
