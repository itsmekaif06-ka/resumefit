"use client";

import { useEffect, useState } from "react";

export const ANALYZE_STEPS = [
  { label: "Uploading & parsing document", hint: "Reading PDF/DOCX content" },
  { label: "Extracting skills & sections", hint: "Matching 124-skill dictionary" },
  { label: "Scoring 8 engineering roles", hint: "Weighted skill + project relevance" },
  { label: "Analyzing resume quality", hint: "17 checks on structure, impact & style" },
  { label: "Generating your report", hint: "Saving to your history" },
];

const TIPS = [
  "Start every bullet with a strong action verb — Built, Designed, Automated.",
  "Add numbers to your impact: “Reduced load time by 40%” beats “improved performance”.",
  "Keep skills focused — 12–25 relevant skills read better than 40 random ones.",
  "Recruiters skim resumes in ~7 seconds. Put your strongest project first.",
  "Replace “responsible for” with what you actually achieved.",
];

export default function AnalyzeLoader({
  filename,
  activeStep,
  complete,
}: {
  filename: string;
  activeStep: number;
  complete?: boolean;
}) {
  const [tipIdx, setTipIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTipIdx((i) => (i + 1) % TIPS.length), 2600);
    return () => clearInterval(t);
  }, []);

  const total = ANALYZE_STEPS.length;
  const doneCount = complete ? total : Math.min(activeStep, total);
  const progress = complete ? 100 : Math.round((doneCount / total) * 100);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-white p-6 sm:p-8 shadow-xl animate-fade-in">
      <div className="pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-blue-200/50 blur-3xl animate-blob" />
      <div
        className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-indigo-200/50 blur-3xl animate-blob"
        style={{ animationDelay: "1.5s" }}
      />

      <div className="relative">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md animate-pop-in">
            RF
          </div>
          <div className="min-w-0">
            <p className="text-sm text-gray-500">Analyzing resume</p>
            <p className="font-semibold truncate">{filename}</p>
          </div>
          <span className="ml-auto text-sm font-mono text-blue-700">{progress}%</span>
        </div>

        <div className="h-2.5 w-full rounded-full bg-gray-100 overflow-hidden mb-6">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-[width] duration-500 ease-out relative"
            style={{ width: `${Math.max(4, progress)}%` }}
          >
            <div className="absolute inset-0 progress-stripes rounded-full" />
          </div>
        </div>

        <ol className="space-y-3 mb-6">
          {ANALYZE_STEPS.map((s, i) => {
            const isDone = complete || i < activeStep;
            const isActive = !complete && i === activeStep;
            return (
              <li key={s.label} className="flex items-center gap-3">
                <span
                  className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-300 ${
                    isDone
                      ? "bg-green-100 border-green-300 text-green-700 animate-check-pop"
                      : isActive
                      ? "bg-blue-600 border-blue-600 text-white animate-step-pulse"
                      : "bg-white border-gray-200 text-gray-400"
                  }`}
                >
                  {isDone ? "✓" : i + 1}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-sm font-medium ${
                      isDone ? "text-gray-800" : isActive ? "text-blue-700" : "text-gray-400"
                    }`}
                  >
                    {s.label}
                  </p>
                  {isActive && (
                    <p className="text-xs text-gray-500 animate-fade-in">{s.hint}</p>
                  )}
                </div>
                {isActive && (
                  <span
                    className="ml-auto spinner"
                    style={{ width: 18, height: 18, borderWidth: 2 }}
                  />
                )}
              </li>
            );
          })}
        </ol>

        <div className="grid gap-3 sm:grid-cols-3 mb-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-2xl border border-gray-100 p-4">
              <div className="h-3 w-2/3 rounded shimmer mb-3" />
              <div className="h-2 w-full rounded shimmer mb-2" />
              <div className="h-2 w-4/5 rounded shimmer" />
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-blue-50/70 border border-blue-100 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 mb-0.5">
            Resume tip
          </p>
          <p key={tipIdx} className="text-sm text-gray-700 animate-tip">
            {TIPS[tipIdx]}
          </p>
        </div>
      </div>
    </section>
  );
}
