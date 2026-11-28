"use client";

import { Eye, Heart, MessageCircle, Play, Send, ThumbsUp } from "lucide-react";
import type { PlatformConfig } from "@/lib/platforms";

interface FeedPreviewCardProps {
  platform: PlatformConfig;
  title: string;
  description: string;
  tags: string[];
}

function truncateText(text: string, limit: number): { display: string; cutCount: number } {
  const clean = text.trim();
  if (clean.length <= limit) {
    return { display: clean, cutCount: 0 };
  }
  return {
    display: `${clean.slice(0, limit).trimEnd()}...`,
    cutCount: clean.length - limit,
  };
}

export function FeedPreviewCard({
  platform,
  title,
  description,
  tags,
}: FeedPreviewCardProps) {
  const fallbackTitle =
    platform.id === "instagram-reels"
      ? "Первая строка подписи появится здесь..."
      : "Название вашего ролика появится здесь...";

  const effectiveTitle = title.trim() || fallbackTitle;
  const { display: previewTitle, cutCount } = truncateText(
    effectiveTitle,
    platform.previewTruncateAt
  );
  const firstDescLine =
    description.trim().split("\n").find((line) => line.trim().length > 0) ||
    "Первая строка описания для ленты и поиска...";

  const previewTags = tags.slice(0, 3);

  return (
    <section
      data-testid="feed-preview-card"
      className="rounded-xl border border-[#1f2d3a] bg-[#0c1219] p-3.5"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
          <Eye className="h-3.5 w-3.5 text-emerald-400" />
          <span>Превью в ленте ({platform.name})</span>
        </div>
        {cutCount > 0 ? (
          <span
            data-testid="preview-truncation-warning"
            className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-300"
          >
            Обрезается (−{cutCount} симв.)
          </span>
        ) : (
          <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
            Виден полностью
          </span>
        )}
      </div>

      {platform.id === "youtube-long" ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          {/* 16:9 Thumbnail */}
          <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg border border-[#253545] bg-gradient-to-br from-[#162330] via-[#101a24] to-[#0b131b] sm:w-44">
            <div className="flex h-full w-full items-center justify-center">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                <Play className="h-4 w-4 fill-current" />
              </div>
            </div>
            <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
              12:48
            </span>
          </div>

          {/* YouTube Meta */}
          <div className="min-w-0 flex-1 space-y-1.5">
            <p
              data-testid="preview-title-text"
              className={`text-sm leading-snug font-semibold ${
                title.trim() ? "text-slate-100" : "text-slate-500"
              }`}
            >
              {previewTitle}
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="inline-block h-4 w-4 rounded-full bg-gradient-to-tr from-emerald-500 to-lime-400" />
              <span>Ваш канал • 0 просмотров • только что</span>
            </div>
            <p className="line-clamp-2 text-xs text-slate-500">{firstDescLine}</p>
          </div>
        </div>
      ) : (
        /* Vertical 9:16 Preview (Shorts / Reels) */
        <div className="flex items-stretch gap-3">
          <div className="relative flex aspect-[9/16] w-24 shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-[#253545] bg-gradient-to-b from-[#172534] via-[#101923] to-[#080d12] p-2">
            <span className="self-start rounded bg-black/60 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">
              {platform.id === "youtube-shorts" ? "SHORTS" : "REELS"}
            </span>
            <div className="flex items-end justify-between gap-1">
              <div className="h-1.5 w-12 rounded-full bg-slate-600/70" />
              <div className="flex flex-col items-center gap-1.5 text-slate-300/80">
                {platform.id === "youtube-shorts" ? (
                  <ThumbsUp className="h-3 w-3" />
                ) : (
                  <Heart className="h-3 w-3" />
                )}
                <MessageCircle className="h-3 w-3" />
                <Send className="h-3 w-3" />
              </div>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-2 py-0.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <span className="inline-block h-4 w-4 rounded-full bg-gradient-to-tr from-emerald-500 to-lime-400" />
              <span className="font-medium text-slate-300">@your_studio</span>
            </div>
            <p
              data-testid="preview-title-text"
              className={`text-sm leading-snug font-semibold ${
                title.trim() ? "text-slate-100" : "text-slate-500"
              }`}
            >
              {previewTitle}
              {platform.id === "instagram-reels" && description.trim() && (
                <span className="ml-1 font-normal text-slate-400">ещё</span>
              )}
            </p>
            <p className="line-clamp-2 text-xs text-slate-500">{firstDescLine}</p>
            {previewTags.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-0.5">
                {previewTags.map((tag) => (
                  <span key={tag} className="font-mono text-[11px] text-emerald-400/90">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
