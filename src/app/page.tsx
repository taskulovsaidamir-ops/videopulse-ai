export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-[1440px] flex-col items-center justify-center px-6 py-12">
      <div className="rounded-2xl border border-[#1f2d3a] bg-[#0f161e] px-8 py-6 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-400">
          Gemini 3.1 Flash-Lite
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-100">
          VideoPulse AI Studio
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Инициализация дизайн-системы Creator Studio завершена.
        </p>
      </div>
    </main>
  );
}
