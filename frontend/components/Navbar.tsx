"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

export default function Navbar() {
  const { user, loading, logout } = useAuth();

  function replayIntro() {
    window.dispatchEvent(new CustomEvent("resumefit:replay-intro"));
  }

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-white/80 border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white text-xs">
            RF
          </span>
          <span>ResumeFit</span>
        </Link>

        <nav className="flex items-center gap-2 text-sm">
          {loading ? null : (
            <>
              <Link href="/" className="px-3 py-1.5 rounded hover:bg-gray-100 transition-colors">
                Home
              </Link>
              <button
                onClick={replayIntro}
                className="px-3 py-1.5 rounded hover:bg-blue-50 text-blue-700 font-medium transition-colors"
                title="Replay 10s FitBot intro"
              >
                Replay Intro
              </button>

              {user ? (
                <>
                  <Link href="/analyze" className="px-3 py-1.5 rounded hover:bg-gray-100 transition-colors">
                    Analyze
                  </Link>
                  <Link href="/history" className="px-3 py-1.5 rounded hover:bg-gray-100 transition-colors">
                    History
                  </Link>
                  <span className="hidden sm:inline text-gray-500 max-w-[180px] truncate px-2">
                    {user.email}
                  </span>
                  <button
                    onClick={logout}
                    className="btn px-3 py-1.5 rounded border border-gray-300 hover:bg-gray-50"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="px-3 py-1.5 rounded hover:bg-gray-100 transition-colors">
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    className="btn px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
