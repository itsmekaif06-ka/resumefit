"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { apiGet, apiDelete } from "@/lib/api";
import type { HistoryItem, HistoryDetail } from "@/lib/types";
import ResultsView from "@/components/ResultsView";

export default function HistoryPage() {
  const { user, loading } = useAuth();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<HistoryDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    if (loading || !user) return;
    setFetching(true);
    setError("");
    apiGet("/api/history")
      .then((data) => setItems(data as HistoryItem[]))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load history"))
      .finally(() => setFetching(false));
  }, [loading, user]);

  async function viewDetail(id: number) {
    setDetailLoading(true);
    setError("");
    try {
      const data = (await apiGet(`/api/history/${id}`)) as HistoryDetail;
      setSelected(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load report");
    } finally {
      setDetailLoading(false);
    }
  }

  async function deleteItem(id: number) {
    if (!window.confirm("Delete this report?")) return;
    setError("");
    try {
      await apiDelete(`/api/history/${id}`);
      setItems((prev) => prev.filter((i) => i.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  if (loading) {
    return <main className="p-8">Loading...</main>;
  }

  if (!user) {
    return (
      <main className="p-8 max-w-xl mx-auto text-center">
        <p className="mb-4">Please log in to see your history.</p>
        <Link href="/login" className="inline-block px-5 py-2 rounded-lg bg-blue-600 text-white">
          Log in
        </Link>
      </main>
    );
  }

  return (
    <main className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">History</h1>
        <Link href="/analyze" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm">
          Analyze another
        </Link>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {fetching ? (
        <p className="text-gray-500">Loading history...</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border bg-white p-8 text-center">
          <p className="text-gray-600 mb-3">No reports yet.</p>
          <Link href="/analyze" className="text-blue-600 underline">
            Analyze your first resume
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border bg-white p-4 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{item.filename}</p>
                <p className="text-sm text-gray-500">
                  Top role: <strong>{item.top_role}</strong> · Fit:{" "}
                  <strong>{item.overall_fit_score}</strong> · Quality:{" "}
                  <strong>{item.quality_score}/100</strong>
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => viewDetail(item.id)}
                  className="px-3 py-1.5 rounded border text-sm hover:bg-gray-50"
                >
                  View
                </button>
                <button
                  onClick={() => deleteItem(item.id)}
                  className="px-3 py-1.5 rounded border border-red-300 text-red-700 text-sm hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {detailLoading && <p className="mt-6 text-gray-500">Loading report...</p>}

      {selected && !detailLoading && (
        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">
              Report #{selected.id} — {selected.filename}
            </h2>
            <button
              onClick={() => setSelected(null)}
              className="text-sm px-3 py-1.5 rounded border hover:bg-gray-50"
            >
              Close
            </button>
          </div>
          <ResultsView
            extracted={selected.extracted}
            quality={selected.quality}
            topRoles={selected.top_roles}
            allRoles={selected.all_roles}
          />
        </section>
      )}
    </main>
  );
}
