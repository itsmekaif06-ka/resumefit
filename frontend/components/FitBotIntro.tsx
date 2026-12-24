"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const TOTAL_MS = 5500;

type Stage = "roll" | "scan" | "joy" | "zoom";

function getStage(elapsed: number): Stage {
  if (elapsed < 1150) return "roll";
  if (elapsed < 3050) return "scan";
  if (elapsed < 4450) return "joy";
  return "zoom";
}

export default function FitBotIntro() {
  const [visible, setVisible] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number>(Date.now());
  const rafRef = useRef<number | null>(null);

  const finish = useCallback(() => {
    setVisible(false);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const startSequence = useCallback(() => {
    setVisible(true);
    setElapsed(0);
    startRef.current = Date.now();

    const tick = () => {
      const now = Date.now();
      const diff = Math.min(TOTAL_MS, now - startRef.current);
      setElapsed(diff);
      if (diff >= TOTAL_MS) {
        finish();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, [finish]);

  useEffect(() => {
    startSequence();
    const onReplay = () => startSequence();
    window.addEventListener("resumefit:replay-intro", onReplay);
    return () => {
      window.removeEventListener("resumefit:replay-intro", onReplay);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [startSequence]);

  if (!visible) return null;

  const stage = getStage(elapsed);
  const seconds = (elapsed / 1000).toFixed(1);
  const progress = Math.min(100, Math.round((elapsed / TOTAL_MS) * 100));

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-gradient-to-br from-blue-50 via-white to-indigo-100 overflow-hidden select-none ${
        stage === "zoom" ? "animate-curtain" : ""
      }`}
    >
      {/* Animated grid background */}
      <div className="pointer-events-none absolute inset-0 animate-grid opacity-70" />
      <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-blue-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-indigo-300/30 blur-3xl" />

      {/* Top bar */}
      <div className="relative z-10 w-full max-w-4xl px-6 pt-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white text-xs font-bold shadow">
            RF
          </span>
          <span className="text-sm font-semibold text-gray-800">ResumeFit Intro</span>
          <span className="text-xs font-mono text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
            {seconds}s / 5.5s
          </span>
        </div>

        <button
          onClick={finish}
          className="btn px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm"
        >
          Skip Intro &rarr;
        </button>
      </div>

      {/* Center stage */}
      <div className="relative z-10 w-full max-w-3xl flex-1 flex flex-col items-center justify-center px-4">
        {/* Welcome banner on joy */}
        <div
          className={`mb-4 transition-all duration-300 ${
            stage === "joy"
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 translate-y-3 scale-95 pointer-events-none"
          }`}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-300 bg-white/95 px-5 py-2 shadow-lg animate-holo-glow">
            <span className="text-lg">🎉</span>
            <span className="font-bold text-gray-900">Welcome to ResumeFit</span>
            <span className="text-xs font-bold bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
              95% Match
            </span>
          </div>
        </div>

        {/* Stage area */}
        <div className="relative w-full h-[290px] flex items-center justify-center">
          {/* Floating holographic resume card */}
          <div
            className={`absolute right-2 sm:right-20 top-1/2 -translate-y-1/2 w-48 h-60 rounded-2xl border-2 border-blue-300 bg-white/95 shadow-2xl overflow-hidden transition-all duration-300 ${
              stage === "scan" || stage === "joy"
                ? "opacity-100 scale-100 animate-resume-float"
                : "opacity-0 scale-90"
            }`}
          >
            <div className="p-3.5 border-b border-blue-100 flex items-center gap-2 bg-blue-50/60">
              <div className="h-8 w-8 rounded-full bg-blue-200 flex items-center justify-center text-xs font-bold text-blue-700">
                CV
              </div>
              <div className="space-y-1 flex-1">
                <div className="h-2 w-24 bg-blue-300 rounded" />
                <div className="h-1.5 w-16 bg-gray-200 rounded" />
              </div>
            </div>

            <div className="p-3.5 space-y-2.5">
              <div className="h-1.5 w-1/3 bg-blue-400 rounded" />
              <div className="h-1.5 w-full bg-gray-200 rounded" />
              <div className="h-1.5 w-5/6 bg-gray-200 rounded" />
              <div className="h-1.5 w-2/3 bg-gray-200 rounded" />
              <div className="pt-1.5" />
              <div className="h-1.5 w-1/4 bg-blue-400 rounded" />
              <div className="h-1.5 w-full bg-gray-200 rounded" />
              <div className="h-1.5 w-4/5 bg-gray-200 rounded" />
              <div className="flex gap-1.5 pt-1">
                <div className="h-4 w-12 bg-green-100 border border-green-300 rounded-full" />
                <div className="h-4 w-10 bg-blue-100 border border-blue-300 rounded-full" />
              </div>
            </div>

            {/* Scan beam */}
            {stage === "scan" && (
              <div className="absolute inset-x-0 h-14 animate-scan-beam pointer-events-none">
                <div className="h-full w-full bg-gradient-to-b from-blue-400/0 via-blue-500/50 to-blue-400/0 border-y border-blue-500 animate-holo-glow" />
              </div>
            )}

            {/* Floating badges */}
            {stage === "scan" && (
              <>
                <div
                  className="absolute -left-20 top-6 animate-badge-pop rounded-lg border border-blue-300 bg-white px-2.5 py-1 text-[11px] font-bold text-blue-700 shadow-md"
                  style={{ animationDelay: "0s" }}
                >
                  ATS 92%
                </div>
                <div
                  className="absolute -right-16 top-24 animate-badge-pop rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 shadow-md"
                  style={{ animationDelay: "0.35s" }}
                >
                  Keywords
                </div>
                <div
                  className="absolute -left-14 bottom-8 animate-badge-pop rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-md"
                  style={{ animationDelay: "0.7s" }}
                >
                  Layout ✓
                </div>
              </>
            )}

            {/* Sparkles on joy */}
            {stage === "joy" && (
              <>
                <span className="absolute -top-3 -left-3 text-xl animate-sparkle">✨</span>
                <span
                  className="absolute -top-2 -right-2 text-lg animate-sparkle"
                  style={{ animationDelay: "0.25s" }}
                >
                  ⭐
                </span>
                <span
                  className="absolute bottom-4 -right-4 text-lg animate-sparkle"
                  style={{ animationDelay: "0.45s" }}
                >
                  ✨
                </span>
              </>
            )}
          </div>

          {/* FitBot */}
          <div
            className={`absolute left-4 sm:left-16 top-1/2 -translate-y-1/2 transition-transform duration-300 ${
              stage === "zoom" ? "animate-zoom-right" : ""
            }`}
            style={{
              transform:
                stage === "roll"
                  ? `translateX(${Math.min(240, (elapsed / 1000) * 260)}px)`
                  : undefined,
            }}
          >
            {/* Motion puffs */}
            {stage === "roll" && (
              <div className="absolute -left-8 bottom-3 flex gap-1">
                <span className="h-3.5 w-3.5 rounded-full bg-blue-300/80 animate-puff" />
                <span
                  className="h-2.5 w-2.5 rounded-full bg-indigo-300/80 animate-puff"
                  style={{ animationDelay: "0.18s" }}
                />
                <span
                  className="h-2 w-2 rounded-full bg-sky-300/80 animate-puff"
                  style={{ animationDelay: "0.34s" }}
                />
              </div>
            )}

            {/* Scanning radar rings around bot */}
            {stage === "scan" && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="absolute h-28 w-28 rounded-full border-2 border-blue-400/60 animate-radar" />
                <span
                  className="absolute h-28 w-28 rounded-full border-2 border-indigo-400/50 animate-radar"
                  style={{ animationDelay: "0.45s" }}
                />
              </div>
            )}

            {/* Thruster flame during zoom */}
            {stage === "zoom" && (
              <div className="absolute -left-8 bottom-6 flex flex-col gap-1.5">
                <span className="h-3 w-10 rounded-full bg-gradient-to-l from-amber-400 via-orange-500 to-red-500 animate-thruster origin-right" />
                <span className="h-2.5 w-8 rounded-full bg-gradient-to-l from-sky-400 to-blue-600 animate-thruster origin-right" />
              </div>
            )}

            <div
              className={`relative ${
                stage === "joy"
                  ? "animate-jump"
                  : stage === "scan"
                  ? "animate-bot-bob"
                  : ""
              }`}
            >
              <svg width="190" height="200" viewBox="0 0 190 200" fill="none">
                {/* Antenna with glow */}
                <line x1="95" y1="22" x2="95" y2="8" stroke="#1d4ed8" strokeWidth="4" />
                <circle cx="95" cy="8" r="7" fill="#60a5fa" className="animate-sparkle" />

                {/* Ears */}
                <rect x="22" y="64" width="14" height="30" rx="7" fill="#1d4ed8" />
                <rect x="154" y="64" width="14" height="30" rx="7" fill="#1d4ed8" />

                {/* Body */}
                <rect x="32" y="30" width="126" height="102" rx="30" fill="#2563eb" />

                {/* Chest LED */}
                <rect x="78" y="104" width="34" height="14" rx="7" fill="#0f172a" />
                <circle cx="88" cy="111" r="3" fill="#22c55e" />
                <circle cx="95" cy="111" r="3" fill="#38bdf8" />
                <circle cx="102" cy="111" r="3" fill="#f59e0b" />

                {/* Visor */}
                <rect x="46" y="48" width="98" height="52" rx="18" fill="#0f172a" />
                <rect x="52" y="52" width="86" height="10" rx="5" fill="#1e293b" />

                {/* Eyes */}
                {stage === "joy" ? (
                  <>
                    <path d="M64 76 Q73 64 82 76" stroke="#38bdf8" strokeWidth="5.5" strokeLinecap="round" />
                    <path d="M108 76 Q117 64 126 76" stroke="#38bdf8" strokeWidth="5.5" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <circle cx="73" cy="75" r="8" fill="#38bdf8" />
                    <circle cx="117" cy="75" r="8" fill="#38bdf8" />
                    <circle cx="76" cy="72" r="2.5" fill="#ffffff" />
                    <circle cx="120" cy="72" r="2.5" fill="#ffffff" />
                  </>
                )}

                {/* Smile */}
                <path
                  d="M78 89 Q95 102 112 89"
                  stroke="#38bdf8"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />

                {/* Waving arm */}
                <g className="animate-wave">
                  <rect
                    x="152"
                    y="72"
                    width="28"
                    height="12"
                    rx="6"
                    fill="#1d4ed8"
                    transform="rotate(-26 152 72)"
                  />
                </g>
                {/* Left arm */}
                <rect x="8" y="72" width="26" height="12" rx="6" fill="#1d4ed8" />

                {/* Wheels */}
                <g className="animate-wheel-spin" style={{ transformOrigin: "64px 154px" }}>
                  <circle cx="64" cy="154" r="19" fill="#1e293b" />
                  <circle cx="64" cy="154" r="8" fill="#94a3b8" />
                  <line x1="64" y1="135" x2="64" y2="173" stroke="#475569" strokeWidth="3" />
                  <line x1="45" y1="154" x2="83" y2="154" stroke="#475569" strokeWidth="3" />
                </g>

                <g className="animate-wheel-spin" style={{ transformOrigin: "126px 154px" }}>
                  <circle cx="126" cy="154" r="19" fill="#1e293b" />
                  <circle cx="126" cy="154" r="8" fill="#94a3b8" />
                  <line x1="126" y1="135" x2="126" y2="173" stroke="#475569" strokeWidth="3" />
                  <line x1="107" y1="154" x2="145" y2="154" stroke="#475569" strokeWidth="3" />
                </g>
              </svg>
            </div>

            {/* Confetti on joy */}
            {stage === "joy" && (
              <div className="pointer-events-none absolute inset-0">
                {[
                  { c: "bg-blue-500", tx: "-70px", ty: "-80px", d: "0s" },
                  { c: "bg-emerald-500", tx: "70px", ty: "-90px", d: "0.1s" },
                  { c: "bg-amber-400", tx: "-100px", ty: "-35px", d: "0.2s" },
                  { c: "bg-rose-500", tx: "95px", ty: "-45px", d: "0.3s" },
                  { c: "bg-indigo-500", tx: "25px", ty: "-105px", d: "0.15s" },
                  { c: "bg-sky-400", tx: "-35px", ty: "-100px", d: "0.35s" },
                  { c: "bg-pink-500", tx: "120px", ty: "-20px", d: "0.4s" },
                ].map((p, i) => (
                  <span
                    key={i}
                    className={`absolute left-1/2 top-10 h-2.5 w-2.5 rounded-sm animate-confetti ${p.c}`}
                    style={
                      {
                        "--tx": p.tx,
                        "--ty": p.ty,
                        animationDelay: p.d,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Caption */}
        <p className="mt-2 text-sm font-semibold text-gray-700">
          {stage === "roll" && "FitBot rolling in..."}
          {stage === "scan" && "Hologram scanning ATS, Keywords & Layout..."}
          {stage === "joy" && "Great fit found! Welcome to ResumeFit ✨"}
          {stage === "zoom" && "Boosting to your workspace..."}
        </p>
      </div>

      {/* Bottom progress */}
      <div className="relative z-10 w-full max-w-3xl px-6 pb-6">
        <div className="h-2.5 w-full rounded-full bg-blue-100 overflow-hidden shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
