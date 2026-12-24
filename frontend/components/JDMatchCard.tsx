"use client";

import type { JDMatchResult } from "@/lib/types";

function Chip({ label, tone }: { label: string; tone: "green" | "red" | "gray" }) {
  const cls =
    tone === "green"
      ? "bg-green-100 text-green-800"
      : tone === "red"
      ? "bg-red-100 text-red-800"
      : "bg-gray-100 text-gray-700";
  return (
    <span className={`inline-block text-xs px-2 py-0.5 rounded mr-1 mb-1 ${cls}`}>
      {label}
    </span>
  );
}

export default function JDMatchCard({ jd }: { jd: JDMatchResult }) {
  const barColor =
    jd.match_score >= 80 ? "bg-green-500" : jd.match_score >= 50 ? "bg-amber-500" : "bg-red-500";

  return (
    <section className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-semibold">Job description match</h2>
        <span className="text-3xl font-bold">{jd.match_score}%</span>
      </div>

      <div className="h-2 bg-gray-200 rounded mb-5 overflow-hidden">
        <div className={`h-2 rounded ${barColor}`} style={{ width: `${jd.match_score}%` }} />
      </div>

      {jd.matched_skills.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-semibold text-gray-600 mb-1">
            Matched skills ({jd.matched_skills.length})
          </p>
          {jd.matched_skills.map((s) => (
            <Chip key={s} label={s} tone="green" />
          ))}
        </div>
      )}

      {jd.missing_skills.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-semibold text-gray-600 mb-1">
            Missing skills ({jd.missing_skills.length})
          </p>
          {jd.missing_skills.map((s) => (
            <Chip key={s} label={s} tone="red" />
          ))}
        </div>
      )}

      {jd.extra_skills.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-semibold text-gray-600 mb-1">
            Extra skills on resume not in JD ({jd.extra_skills.length})
          </p>
          {jd.extra_skills.map((s) => (
            <Chip key={s} label={s} tone="gray" />
          ))}
        </div>
      )}

      <ul className="text-sm text-gray-700 list-disc pl-5 space-y-1">
        {jd.reasons.map((r, i) => (
          <li key={i}>{r}</li>
        ))}
      </ul>
    </section>
  );
}
