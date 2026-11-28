"use client";

import {
  Clapperboard,
  Film,
  Lightbulb,
  Sparkles,
  Tags,
  Tv,
} from "lucide-react";
import { PLATFORM_LIST, type PlatformId } from "@/lib/platforms";

export type StudioTab = "idea" | "metadata";

interface HeaderBarProps {
  platform: PlatformId;
  onPlatformChange: (platform: PlatformId) => void;
  activeTab: StudioTab;
  onTabChange: (tab: StudioTab) => void;
  hasIdeaContext: boolean;
}

function PlatformIcon({ id }: { id: PlatformId }) {
  if (id === "youtube-long") return <Tv className="h-3.5 w-3.5" />;
  if (id === "youtube-shorts") return <Clapperboard className="h-3.5 w-3.5" />;
  return <Film className="h-3.5 w-3.5" />;
}

export function HeaderBar({
  platform,
  onPlatformChange,
  activeTab,
  onTabChange,
  hasIdeaContext,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1f2d3a] bg-[#090d12]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 to-lime-500/10 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.12)]">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold tracking-tight text-slate-100">
                  VideoPulse AI
                </span>
                <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-300 sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-lime-400" />
                  gemini-3.1-flash-lite
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Creator Studio • Оценка идей и упаковки роликов
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300 sm:hidden">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-400" />
            3.1 Flash-Lite
          </span>
        </div>

        {/* Platform selector + Mode tabs */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between lg:gap-4">
          {/* Platform switcher */}
          <div
            role="group"
            aria-label="Выбор платформы"
            className="inline-flex rounded-xl border border-[#1f2d3a] bg-[#0f161e] p-1"
          >
            {PLATFORM_LIST.map((item) => {
              const isActive = item.id === platform;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`platform-${item.id}`}
                  aria-pressed={isActive}
                  onClick={() => onPlatformChange(item.id)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all sm:flex-none sm:px-3 ${
                    isActive
                      ? "bg-[#192634] text-emerald-300 shadow-sm ring-1 ring-emerald-500/35"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <PlatformIcon id={item.id} />
                  <span className="whitespace-nowrap">{item.shortName}</span>
                  <span className="hidden font-mono text-[10px] text-slate-500 md:inline">
                    {item.aspectLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Main Tabs */}
          <div
            role="tablist"
            aria-label="Режим оценки"
            className="inline-flex rounded-xl border border-[#1f2d3a] bg-[#0f161e] p-1"
          >
            <button
              type="button"
              role="tab"
              data-testid="tab-idea"
              aria-selected={activeTab === "idea"}
              onClick={() => onTabChange("idea")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:flex-none ${
                activeTab === "idea"
                  ? "bg-emerald-500 text-slate-950 shadow-sm"
                  : "text-slate-300 hover:bg-[#141d27] hover:text-slate-100"
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span>Оценка идеи</span>
            </button>
            <button
              type="button"
              role="tab"
              data-testid="tab-metadata"
              aria-selected={activeTab === "metadata"}
              onClick={() => onTabChange("metadata")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:flex-none ${
                activeTab === "metadata"
                  ? "bg-emerald-500 text-slate-950 shadow-sm"
                  : "text-slate-300 hover:bg-[#141d27] hover:text-slate-100"
              }`}
            >
              <Tags className="h-3.5 w-3.5" />
              <span>Оценка метаданных</span>
              {hasIdeaContext && activeTab !== "metadata" && (
                <span
                  title="Есть контекст идеи для переноса"
                  className="h-1.5 w-1.5 rounded-full bg-lime-400"
                />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
