"use client";

import { useState, type KeyboardEvent } from "react";
import { Hash, Plus, X } from "lucide-react";
import type { PlatformConfig } from "@/lib/platforms";

interface TagChipsInputProps {
  tags: string[];
  onChange: (nextTags: string[]) => void;
  platform: PlatformConfig;
}

const MAX_HARD_TAGS = 30;

export function TagChipsInput({ tags, onChange, platform }: TagChipsInputProps) {
  const [draft, setDraft] = useState("");

  function addRawTags(raw: string) {
    const pieces = raw
      .split(/[,;\n]+/)
      .map((item) => item.replace(/^#+/, "").trim())
      .filter((item) => item.length > 0 && item.length <= 60);

    if (pieces.length === 0) return;

    const existingLower = new Set(tags.map((t) => t.toLowerCase()));
    const next = [...tags];

    for (const piece of pieces) {
      if (next.length >= MAX_HARD_TAGS) break;
      const lower = piece.toLowerCase();
      if (!existingLower.has(lower)) {
        existingLower.add(lower);
        next.push(piece);
      }
    }

    onChange(next);
    setDraft("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addRawTags(draft);
    } else if (e.key === "Backspace" && draft === "" && tags.length > 0) {
      e.preventDefault();
      onChange(tags.slice(0, -1));
    }
  }

  function removeTag(index: number) {
    onChange(tags.filter((_, i) => i !== index));
  }

  const isOverRecommended = tags.length > platform.recommendedTagsMax;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="tags-chip-input"
          className="flex items-center gap-1.5 text-xs font-medium text-slate-300"
        >
          <Hash className="h-3.5 w-3.5 text-emerald-400" />
          <span>{platform.tagsLabel}</span>
        </label>
        <span
          data-testid="tags-counter"
          className={`font-mono text-xs tabular-nums ${
            isOverRecommended ? "text-amber-400" : "text-slate-400"
          }`}
        >
          {tags.length} / {platform.recommendedTagsMax} рек.
        </span>
      </div>

      <div className="rounded-xl border border-[#1f2d3a] bg-[#141d27] p-2.5 transition-colors focus-within:border-emerald-500/70 focus-within:ring-1 focus-within:ring-emerald-500/30">
        {tags.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5" data-testid="tag-chips-list">
            {tags.map((tag, idx) => (
              <span
                key={`${tag}-${idx}`}
                data-testid="tag-chip"
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-200"
              >
                <span>
                  {platform.tagPrefix}
                  {tag}
                </span>
                <button
                  type="button"
                  aria-label={`Удалить тег ${tag}`}
                  onClick={() => removeTag(idx)}
                  className="rounded p-0.5 text-emerald-300/70 transition-colors hover:bg-emerald-500/20 hover:text-emerald-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            id="tags-chip-input"
            data-testid="tags-input"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (draft.trim()) addRawTags(draft);
            }}
            placeholder={platform.tagsPlaceholder}
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            data-testid="add-tag-button"
            onClick={() => addRawTags(draft)}
            disabled={!draft.trim() || tags.length >= MAX_HARD_TAGS}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#2b3d4f] bg-[#192431] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Добавить</span>
          </button>
        </div>
      </div>

      <p className="text-[11px] text-slate-500">
        Нажмите <span className="font-mono text-slate-400">Enter</span> или запятую для создания
        чипса. Можно вставить сразу несколько через запятую.
      </p>
    </div>
  );
}
