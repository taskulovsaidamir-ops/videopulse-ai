"use client";

import { useState } from "react";
import { IDEA_EXAMPLES, METADATA_EXAMPLES } from "@/lib/examples";
import { PLATFORMS, type PlatformId } from "@/lib/platforms";
import type { EvaluationResult, RewriteBlock } from "@/lib/schemas";
import { EvaluationDashboard } from "./EvaluationDashboard";
import { HeaderBar, type StudioTab } from "./HeaderBar";
import { IdeaForm, type IdeaFormValues } from "./IdeaForm";
import { MetadataForm, type MetadataFormValues } from "./MetadataForm";

const INITIAL_IDEA_FORM: IdeaFormValues = {
  idea: "",
  audience: "",
  hook: "",
  includeRewrite: true,
};

const INITIAL_METADATA_FORM: MetadataFormValues = {
  title: "",
  description: "",
  tags: [],
  ideaContext: "",
  includeRewrite: true,
};

export function StudioWorkspace() {
  const [platformId, setPlatformId] = useState<PlatformId>("youtube-long");
  const [activeTab, setActiveTab] = useState<StudioTab>("idea");

  const [ideaForm, setIdeaForm] = useState<IdeaFormValues>(INITIAL_IDEA_FORM);
  const [metadataForm, setMetadataForm] = useState<MetadataFormValues>(INITIAL_METADATA_FORM);

  const [ideaResult, setIdeaResult] = useState<EvaluationResult | null>(null);
  const [metadataResult, setMetadataResult] = useState<EvaluationResult | null>(null);

  const [loadingTab, setLoadingTab] = useState<StudioTab | null>(null);
  const [errorByTab, setErrorByTab] = useState<Record<StudioTab, string | null>>({
    idea: null,
    metadata: null,
  });

  const platform = PLATFORMS[platformId];
  const currentResult = activeTab === "idea" ? ideaResult : metadataResult;
  const isCurrentLoading = loadingTab === activeTab;
  const currentError = errorByTab[activeTab];

  async function postEvaluation(url: string, payload: unknown): Promise<EvaluationResult> {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45_000);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Ошибка сервера при выполнении оценки.");
      }
      return data as EvaluationResult;
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new Error(
          "ИИ-сервер отвечает слишком долго (превышен таймаут 45 сек). Нажмите «Повторить анализ»."
        );
      }
      throw err;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  async function submitIdeaEvaluation() {
    setLoadingTab("idea");
    setErrorByTab((prev) => ({ ...prev, idea: null }));
    try {
      const data = await postEvaluation("/api/evaluate-idea", {
        platform: platformId,
        idea: ideaForm.idea,
        audience: ideaForm.audience,
        hook: ideaForm.hook,
        includeRewrite: ideaForm.includeRewrite,
      });
      setIdeaResult(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Не удалось связаться с сервером оценки.";
      setErrorByTab((prev) => ({ ...prev, idea: message }));
    } finally {
      setLoadingTab((prev) => (prev === "idea" ? null : prev));
    }
  }

  async function submitMetadataEvaluation() {
    setLoadingTab("metadata");
    setErrorByTab((prev) => ({ ...prev, metadata: null }));
    try {
      const data = await postEvaluation("/api/evaluate-metadata", {
        platform: platformId,
        title: metadataForm.title,
        description: metadataForm.description,
        tags: metadataForm.tags,
        ideaContext: metadataForm.ideaContext,
        includeRewrite: metadataForm.includeRewrite,
      });
      setMetadataResult(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Не удалось связаться с сервером оценки.";
      setErrorByTab((prev) => ({ ...prev, metadata: message }));
    } finally {
      setLoadingTab((prev) => (prev === "metadata" ? null : prev));
    }
  }

  function handleInsertIdeaExample() {
    const example = IDEA_EXAMPLES[platformId];
    setIdeaForm((prev) => ({
      ...prev,
      idea: example.idea,
      audience: example.audience,
      hook: example.hook,
    }));
    setErrorByTab((prev) => ({ ...prev, idea: null }));
  }

  function handleInsertMetadataExample() {
    const example = METADATA_EXAMPLES[platformId];
    setMetadataForm((prev) => ({
      ...prev,
      title: example.title,
      description: example.description,
      tags: [...example.tags],
      ideaContext: prev.ideaContext || example.ideaContext,
    }));
    setErrorByTab((prev) => ({ ...prev, metadata: null }));
  }

  function handleTransferIdeaToMetadata() {
    const trimmedIdea = ideaForm.idea.trim();
    const generated = ideaResult?.rewrites;
    setMetadataForm((prev) => ({
      ...prev,
      ideaContext: trimmedIdea || prev.ideaContext,
      title: prev.title || generated?.titles[0]?.text || "",
      description: prev.description || generated?.description || "",
      tags: prev.tags.length > 0 ? prev.tags : generated?.tags ?? [],
    }));
    setActiveTab("metadata");
  }

  function handleApplyAllRewritesToMetadata(rewrites: RewriteBlock) {
    setMetadataForm((prev) => ({
      ...prev,
      ideaContext: prev.ideaContext || ideaForm.idea.trim(),
      title: rewrites.titles[0]?.text ?? prev.title,
      description: rewrites.description,
      tags: [...rewrites.tags],
    }));
    setActiveTab("metadata");
  }

  function handleApplyTitleToMetadata(title: string) {
    setMetadataForm((prev) => ({
      ...prev,
      ideaContext: prev.ideaContext || ideaForm.idea.trim(),
      title,
    }));
    setActiveTab("metadata");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <HeaderBar
        platform={platformId}
        onPlatformChange={(nextPlatform) => {
          setPlatformId(nextPlatform);
        }}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        hasIdeaContext={ideaForm.idea.trim().length > 0}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:py-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Panel: Studio Inputs */}
          <section className="rounded-2xl border border-[#1f2d3a] bg-[#0f161e] p-4 shadow-[0_8px_32px_rgba(0,0,0,0.28)] sm:p-6 lg:sticky lg:top-[84px] lg:col-span-5">
            {activeTab === "idea" ? (
              <IdeaForm
                values={ideaForm}
                platform={platform}
                isLoading={loadingTab === "idea"}
                onChange={setIdeaForm}
                onInsertExample={handleInsertIdeaExample}
                onReset={() => {
                  setIdeaForm(INITIAL_IDEA_FORM);
                  setIdeaResult(null);
                  setErrorByTab((prev) => ({ ...prev, idea: null }));
                }}
                onSubmit={submitIdeaEvaluation}
                onTransferToMetadata={handleTransferIdeaToMetadata}
              />
            ) : (
              <MetadataForm
                values={metadataForm}
                platform={platform}
                isLoading={loadingTab === "metadata"}
                onChange={setMetadataForm}
                onInsertExample={handleInsertMetadataExample}
                onReset={() => {
                  setMetadataForm(INITIAL_METADATA_FORM);
                  setMetadataResult(null);
                  setErrorByTab((prev) => ({ ...prev, metadata: null }));
                }}
                onSubmit={submitMetadataEvaluation}
              />
            )}
          </section>

          {/* Right Panel: Evaluation Dashboard */}
          <section className="lg:col-span-7">
            <EvaluationDashboard
              result={currentResult}
              isLoading={isCurrentLoading}
              error={currentError}
              platform={platform}
              activeTab={activeTab}
              onRetry={
                activeTab === "idea" ? submitIdeaEvaluation : submitMetadataEvaluation
              }
              onTransferIdeaToMetadata={handleTransferIdeaToMetadata}
              onApplyAllToMetadata={handleApplyAllRewritesToMetadata}
              onApplyTitleToMetadata={handleApplyTitleToMetadata}
            />
          </section>
        </div>
      </main>

      <footer className="border-t border-[#18232e] py-4">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6">
          <span>VideoPulse AI • Stateless Creator Studio (без хранения истории)</span>
          <span className="font-mono text-[11px] text-slate-500">
            Powered by Google Gemini 3.8 Flash (Medium)
          </span>
        </div>
      </footer>
    </div>
  );
}
