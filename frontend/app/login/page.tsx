"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import MiniFitBot from "@/components/MiniFitBot";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const coveringEyes = passwordFocused && !showPassword;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-56px)] flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <form
        onSubmit={onSubmit}
        className="relative w-full max-w-sm bg-white p-7 pt-10 rounded-2xl shadow-lg animate-pop-in"
      >
        <MiniFitBot coveringEyes={coveringEyes} />

        <h1 className="text-2xl font-bold mb-1">Welcome back</h1>
        <p className="text-sm text-gray-500 mb-5">Log in to continue to ResumeFit.</p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full border p-2.5 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />

        <div className="relative mb-3">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setPasswordFocused(true)}
            onBlur={() => setPasswordFocused(false)}
            required
            className="w-full border p-2.5 pr-16 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-blue-600 hover:text-blue-800 px-2 py-1"
            tabIndex={-1}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        {error && (
          <p className="text-red-600 text-sm mb-3 break-words animate-fade-in">{error}</p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="btn w-full bg-blue-600 text-white p-2.5 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
        >
          {busy && <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />}
          {busy ? "Logging in..." : "Log in"}
        </button>

        <p className="text-sm mt-4 text-center">
          No account?{" "}
          <Link href="/signup" className="text-blue-600 underline">
            Sign up
          </Link>
        </p>
      </form>
    </main>
  );
}
