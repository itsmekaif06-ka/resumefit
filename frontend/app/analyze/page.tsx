"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { apiPostForm } from "@/lib/api";
import type {
  AnalysisResponse,
  JDAnalyzeResponse,
  JDMatchResult,
} from "@/lib/types";
import ResultsView from "@/components/ResultsView";
import JDMatchCard from "@/components/JDMatchCard";

const MIN_LOADING_MS = 3000;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function AnalyzePage() {
  const { user, loading } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [jdText, setJdText] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [jdMatch, setJdMatch] = useState<JDMatchResult | null>(null);

  if (loading) {
    return (
      <main className="p-8 flex justify-center">
        <div className="spinner" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="p-8 max-w-xl mx-auto text-center">
        <p className="mb-4">Please log in to analyze a resume.</p>
        <Link
          href="/login"
          className="inline-block px-5 py-2 rounded-lg bg-blue-600 text-white"
        >
          Log in
        </Link>
      </main>
    );
  }

  function pickFile(f: File | null) {
    if (!f) return;
    const name = f.name.toLowerCase();
    if (!name.endsWith(".pdf") && !name.endsWith(".docx") && !name.endsWith(".doc")) {
      setError("Please select a PDF or DOCX file.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError("File is larger than 5MB.");
      return;
    }
    setError("");
    setFile(f);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setError("");
    setResult(null);
    setJdMatch(null);
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);

      const trimmedJd = jdText.trim();
      if (trimmedJd.length >= 30) {
        fd.append("jd_text", trimmedJd);
        const [res] = await Promise.all([
          apiPostForm("/api/analyze/jd", fd),
          sleep(MIN_LOADING_MS),
        ]);
        const jd = res as JDAnalyzeResponse;
        setResult(jd.analysis);
        setJdMatch(jd.jd_match);
      } else {
        const [res] = await Promise.all([
          apiPostForm("/api/analyze", fd),
          sleep(MIN_LOADING_MS),
        ]);
        setResult(res as AnalysisResponse);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-1">Analyze resume</h1>
      <p className="text-sm text-gray-500 mb-6">
        PDF or DOCX, max 5MB. Optionally paste a job description to also see a JD match score.
      </p>

      <form onSubmit={onSubmit} className="mb-8 space-y-4">
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            pickFile(e.dataTransfer.files?.[0] || null);
          }}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
            dragOver ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white hover:border-blue-400"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,.doc"
            onChange={(e) => pickFile(e.target.files?.[0] || null)}
            className="hidden"
          />

          {file ? (
            <div className="space-y-1">
              <p className="text-sm text-gray-500">Selected resume:</p>
              <p className="font-semibold text-gray-900 break-all">{file.name}</p>
              <p className="text-xs text-gray-500">
                {(file.size / 1024).toFixed(1)} KB — click to change
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-base font-medium text-gray-800">
                Drag &amp; drop your resume here
              </p>
              <p className="text-sm text-gray-500">or</p>
              <span className="btn inline-block px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium">
                Choose Resume (PDF / DOCX)
              </span>
              <p className="text-xs text-gray-400 pt-1">Max 5MB</p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <label className="block text-sm font-medium mb-2">
            Job description <span className="text-gray-400">(optional)</span>
          </label>
          <textarea
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            rows={6}
            placeholder="Paste a job description here (e.g. mechanical engineer, backend developer, ECE, finance...). Leave empty for role-fit analysis only."
            className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500 mt-2">
            Minimum 30 characters to activate JD matching. Max 20,000 characters.
          </p>
        </div>

        <button
          type="submit"
          disabled={!file || busy}
          className="btn px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium disabled:opacity-50"
        >
          {busy
            ? "Analyzing..."
            : jdText.trim().length >= 30
            ? "Analyze + match JD"
            : "Analyze resume"}
        </button>
      </form>

      {error && (
        <div className="mb-6 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {busy && (
        <div className="rounded-2xl border bg-white p-10 text-center">
          <div className="spinner mx-auto" />
          <p className="mt-4 text-sm text-gray-600">
            {jdText.trim().length >= 30
              ? "Analyzing resume and matching JD..."
              : "Analyzing resume..."}
          </p>
        </div>
      )}

      {result && !busy && (
        <div className="space-y-6">
          <p className="text-sm text-gray-500">
            Report #{result.resume_id} saved to your history.
          </p>

          {result.ai_summary && (
            <section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
              <h2 className="text-lg font-semibold mb-1">AI career summary</h2>
              <p className="text-sm text-gray-800 whitespace-pre-line">{result.ai_summary}</p>
            </section>
          )}

          {jdMatch && <JDMatchCard jd={jdMatch} />}

          <ResultsView
            extracted={result.extracted}
            quality={result.quality}
            topRoles={result.top_roles}
            allRoles={result.all_roles}
          />
        </div>
      )}
    </main>
  );
}
