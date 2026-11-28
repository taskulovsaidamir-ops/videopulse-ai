"use client";

import { useId } from "react";

interface RadialGaugeProps {
  score: number;
  size?: number;
}

export function getScoreTone(score: number) {
  if (score >= 75) {
    return {
      text: "text-emerald-400",
      badge: "border-emerald-500/30 bg-emerald-500/12 text-emerald-300",
      bar: "from-emerald-500 to-lime-400",
      strokeStart: "#10b981",
      strokeEnd: "#84cc16",
      glow: "drop-shadow(0 0 12px rgba(16, 185, 129, 0.35))",
    };
  }
  if (score >= 50) {
    return {
      text: "text-amber-400",
      badge: "border-amber-500/30 bg-amber-500/12 text-amber-300",
      bar: "from-amber-500 to-yellow-400",
      strokeStart: "#f59e0b",
      strokeEnd: "#facc15",
      glow: "drop-shadow(0 0 12px rgba(245, 158, 11, 0.3))",
    };
  }
  return {
    text: "text-rose-400",
    badge: "border-rose-500/30 bg-rose-500/12 text-rose-300",
    bar: "from-rose-500 to-red-400",
    strokeStart: "#f43f5e",
    strokeEnd: "#fb7185",
    glow: "drop-shadow(0 0 12px rgba(244, 63, 94, 0.32))",
  };
}

export function RadialGauge({ score, size = 128 }: RadialGaugeProps) {
  const gradientId = useId();
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const tone = getScoreTone(clamped);

  return (
    <div
      data-testid="radial-gauge"
      aria-label={`Итоговая оценка ${clamped} из 100`}
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 transform"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={tone.strokeStart} />
            <stop offset="100%" stopColor={tone.strokeEnd} />
          </linearGradient>
        </defs>

        {/* Background Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#1c2936"
          strokeWidth={strokeWidth}
        />

        {/* Value Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            filter: tone.glow,
            transition: "stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span
          data-testid="overall-score-value"
          className={`font-mono text-3xl font-bold tracking-tight tabular-nums ${tone.text}`}
        >
          {clamped}
        </span>
        <span className="font-mono text-[11px] text-slate-500">/ 100</span>
      </div>
    </div>
  );
}
