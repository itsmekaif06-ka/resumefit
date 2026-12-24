"use client";

import type { ExtractedResume, QualityReport, RoleScore } from "@/lib/types";

const sevStyle: Record<string, string> = {
  critical: "bg-red-50 text-red-800 border-red-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  info: "bg-blue-50 text-blue-800 border-blue-200",
};

function ratingStyle(rating?: string) {
  if (rating === "Excellent") return "bg-green-100 text-green-800 border-green-300";
  if (rating === "Good") return "bg-amber-100 text-amber-800 border-amber-300";
  return "bg-gray-100 text-gray-700 border-gray-300";
}

function SkillChip({ label, tone }: { label: string; tone: "green" | "red" | "gray" }) {
  const cls =
    tone === "green"
      ? "bg-green-100 text-green-800"
      : tone === "red"
      ? "bg-red-100 text-red-800"
      : "bg-gray-100 text-gray-700";
  return <span className={`inline-block text-xs px-2 py-0.5 rounded mr-1 mb-1 ${cls}`}>{label}</span>;
}

export default function ResultsView({
  extracted,
  quality,
  topRoles,
  allRoles,
}: {
  extracted: ExtractedResume;
  quality: QualityReport;
  topRoles: RoleScore[];
  allRoles: RoleScore[];
}) {
  const barColor =
    quality.score >= 80 ? "bg-green-500" : quality.score >= 50 ? "bg-amber-500" : "bg-red-500";

  return (
    <div className="space-y-8">
      {/* Quality summary */}
      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold">Resume quality</h2>
          <span className="text-3xl font-bold">{quality.score}/100</span>
        </div>
        <div className="h-2 bg-gray-200 rounded mb-4 overflow-hidden">
          <div className={`h-2 rounded ${barColor}`} style={{ width: `${quality.score}%` }} />
        </div>

        {quality.issues.length > 0 ? (
          <div className="space-y-2">
            {quality.issues.map((i) => (
              <div key={i.id} className={`border rounded-lg p-3 ${sevStyle[i.severity] || sevStyle.info}`}>
                <div className="flex items-center gap-2 text-xs uppercase font-semibold mb-1">
                  <span>{i.severity}</span>
                  <span>·</span>
                  <span>{i.category}</span>
                </div>
                <p className="text-sm font-medium">{i.message}</p>
                <p className="text-sm mt-1">Fix: {i.suggestion}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-green-700">No issues found.</p>
        )}

        {quality.passed.length > 0 && (
          <p className="text-xs text-gray-500 mt-3">
            Passed checks ({quality.passed.length}): {quality.passed.join(", ")}
          </p>
        )}
      </section>

      {/* Top 3 roles */}
      <section>
        <h2 className="text-xl font-semibold mb-3">Top 3 best-fit roles</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {topRoles.map((r, idx) => (
            <div
              key={r.role}
              className={`rounded-2xl border bg-white p-5 ${idx === 0 ? "border-blue-500 shadow" : ""}`}
            >
              <div className="flex items-center justify-between mb-2 gap-2">
                <h3 className="font-semibold leading-tight">{r.role}</h3>
                <div className="text-right shrink-0">
                  <div className="text-2xl font-bold">{r.score}</div>
                  <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded border ${ratingStyle(r.rating)}`}>
                    {r.rating || "Low"}
                  </span>
                </div>
              </div>
              <div className="h-2 bg-gray-200 rounded mb-3 overflow-hidden">
                <div className="h-2 bg-blue-500 rounded" style={{ width: `${r.score}%` }} />
              </div>

              {r.matched_skills.length > 0 && (
                <div className="mb-2">
                  <p className="text-xs font-semibold text-gray-600 mb-1">Matched</p>
                  {r.matched_skills.map((s) => (
                    <SkillChip key={s} label={s} tone="green" />
                  ))}
                </div>
              )}

              {r.missing_skills.length > 0 && (
                <div className="mb-2">
                  <p className="text-xs font-semibold text-gray-600 mb-1">Missing</p>
                  {r.missing_skills.map((s) => (
                    <SkillChip key={s} label={s} tone="red" />
                  ))}
                </div>
              )}

              <ul className="text-xs text-gray-700 list-disc pl-4 space-y-0.5">
                {r.reasons.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* All role scores */}
      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4">
          All {allRoles.length} role scores
        </h2>
        <div className="space-y-2.5">
          {allRoles.map((r) => (
            <div key={r.role} className="flex items-center gap-3">
              <span className="w-56 text-sm truncate" title={r.role}>{r.role}</span>
              <div className="flex-1 h-4 bg-gray-100 rounded overflow-hidden">
                <div className="h-4 bg-indigo-500 rounded" style={{ width: `${r.score}%` }} />
              </div>
              <span className="w-12 text-right text-sm font-mono">{r.score}</span>
              <span className={`w-20 text-center text-[10px] uppercase font-semibold px-2 py-0.5 rounded border ${ratingStyle(r.rating)}`}>
                {r.rating || "Low"}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Extracted info */}
      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-3">Extracted from resume</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm mb-4">
          <div><dt className="text-gray-500">Email</dt><dd>{extracted.email || "-"}</dd></div>
          <div><dt className="text-gray-500">Phone</dt><dd>{extracted.phone || "-"}</dd></div>
          <div><dt className="text-gray-500">LinkedIn</dt><dd className="break-all">{extracted.linkedin || "-"}</dd></div>
          <div><dt className="text-gray-500">GitHub</dt><dd className="break-all">{extracted.github || "-"}</dd></div>
          <div><dt className="text-gray-500">Word count</dt><dd>{extracted.word_count}</dd></div>
          <div><dt className="text-gray-500">Sections found</dt><dd>{extracted.sections_found.join(", ") || "-"}</dd></div>
        </dl>

        <h3 className="text-sm font-semibold text-gray-600 mb-1">
          Skills ({extracted.skills.length})
        </h3>
        <div className="mb-4">
          {extracted.skills.length > 0 ? (
            extracted.skills.map((s) => <SkillChip key={s} label={s} tone="gray" />)
          ) : (
            <span className="text-sm text-gray-500">No skills detected.</span>
          )}
        </div>

        {extracted.projects.length > 0 && (
          <>
            <h3 className="text-sm font-semibold text-gray-600 mb-1">Projects</h3>
            <ul className="text-sm list-disc pl-5 mb-3">
              {extracted.projects.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </>
        )}

        {extracted.experience.length > 0 && (
          <>
            <h3 className="text-sm font-semibold text-gray-600 mb-1">Experience</h3>
            <ul className="text-sm list-disc pl-5">
              {extracted.experience.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
