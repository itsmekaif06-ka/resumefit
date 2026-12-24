"use client";

export default function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-3">
      <div className="spinner" />
      {label && <p className="text-sm text-gray-500 animate-fade-in">{label}</p>}
    </div>
  );
}
