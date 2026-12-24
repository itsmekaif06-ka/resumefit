"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

const FEATURES = [
  {
    title: "65+ all-field role scores",
    desc: "Software, Mechanical, ECE, EEE, Civil, Chemical, Finance, Nurse, HR, Marketing & more — with Excellent/Good/Low ratings.",
  },
  {
    title: "Explainable rating",
    desc: "Matched skills, missing skills, and the reason behind every role score.",
  },
  {
    title: "Quality + JD match",
    desc: "17 resume checks plus paste any job description (any branch) to see how well you match.",
  },
  {
    title: "Private by design",
    desc: "Only extracted structured data is stored. Uploaded files are never kept.",
  },
];

const STEPS = [
  "Create an account",
  "Upload your resume (PDF or DOCX)",
  "Optionally paste a job description (any field)",
  "See your best-fit role rating & fix suggestions",
];

export default function HomePage() {
  const { user, loading } = useAuth();

  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-50 via-white to-indigo-50" />
        <div className="max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
          <span className="inline-block mb-4 text-xs font-medium px-3 py-1 rounded-full bg-blue-100 text-blue-700 animate-fade-in">
            Resume analyzer · All-fields role recommender
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900 animate-slide-up">
            Find the field and role your resume
            <span className="text-blue-600"> actually fits</span>
          </h1>
          <p
            className="mt-4 text-gray-600 max-w-xl mx-auto animate-slide-up"
            style={{ animationDelay: "0.08s" }}
          >
            Whether you are from Software, Mechanical, ECE, EEE, Civil, Chemical, Finance,
            Marketing, Nursing or HR — ResumeFit extracts your skills, rates 65+ roles,
            and matches you against any job description.
          </p>

          <div
            className="mt-8 flex items-center justify-center gap-3 animate-slide-up"
            style={{ animationDelay: "0.16s" }}
          >
            {loading ? null : user ? (
              <Link
                href="/analyze"
                className="btn px-6 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700"
              >
                Analyze a resume
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="btn px-6 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700"
                >
                  Get started free
                </Link>
                <Link
                  href="/login"
                  className="btn px-6 py-3 rounded-lg border border-gray-300 bg-white font-medium hover:bg-gray-50"
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-8">What you get</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="animate-slide-up rounded-xl border border-gray-200 bg-white p-5 hover:shadow-md transition-shadow"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <h3 className="font-semibold mb-1">{f.title}</h3>
              <p className="text-sm text-gray-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border-t border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold text-center mb-8">How it works</h2>
          <ol className="grid gap-6 sm:grid-cols-4">
            {STEPS.map((s, i) => (
              <li
                key={s}
                className="animate-slide-up text-center"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <div className="mx-auto h-9 w-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold mb-2">
                  {i + 1}
                </div>
                <p className="text-sm text-gray-700">{s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-4 py-10 text-center text-sm text-gray-500">
        Built with Next.js + FastAPI · ResumeFit
      </footer>
    </main>
  );
}
