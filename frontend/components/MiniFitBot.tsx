"use client";

export default function MiniFitBot({
  coveringEyes,
  peekingRight = false,
}: {
  coveringEyes: boolean;
  peekingRight?: boolean;
}) {
  return (
    <div
      className={`pointer-events-none absolute -top-11 ${
        peekingRight ? "right-8" : "left-1/2 -translate-x-1/2"
      } flex flex-col items-center select-none`}
    >
      {/* Tooltip */}
      <div
        className={`mb-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold shadow-sm transition-all duration-200 ${
          coveringEyes
            ? "bg-amber-100 text-amber-800 border border-amber-300 opacity-100"
            : "bg-blue-50 text-blue-700 border border-blue-200 opacity-90"
        }`}
      >
        {coveringEyes ? "🙈 Eyes covered — safe!" : "👀 Peeking!"}
      </div>

      <div
        className={`relative ${
          coveringEyes ? "animate-mini-cover" : "animate-mini-peek"
        }`}
      >
        <svg width="76" height="62" viewBox="0 0 76 62" fill="none">
          {/* Antenna */}
          <line x1="38" y1="14" x2="38" y2="5" stroke="#1d4ed8" strokeWidth="2.5" />
          <circle cx="38" cy="5" r="3.5" fill="#60a5fa" />
          {/* Ears */}
          <rect x="6" y="26" width="7" height="14" rx="3.5" fill="#1d4ed8" />
          <rect x="63" y="26" width="7" height="14" rx="3.5" fill="#1d4ed8" />
          {/* Head */}
          <rect x="12" y="14" width="52" height="44" rx="14" fill="#2563eb" />
          {/* Visor */}
          <rect x="18" y="22" width="40" height="24" rx="8" fill="#0f172a" />
          {/* Eyes or covered hands */}
          {coveringEyes ? (
            <>
              {/* Tiny robot hands covering eyes */}
              <rect
                x="22"
                y="26"
                width="13"
                height="11"
                rx="5"
                fill="#60a5fa"
                className="animate-pop-in"
              />
              <rect
                x="41"
                y="26"
                width="13"
                height="11"
                rx="5"
                fill="#60a5fa"
                className="animate-pop-in"
              />
              <text
                x="38"
                y="42"
                textAnchor="middle"
                fontSize="8"
                fill="#38bdf8"
                fontWeight="bold"
              >
                ^ ^
              </text>
            </>
          ) : (
            <>
              <circle cx="28" cy="33" r="3.5" fill="#38bdf8" />
              <circle cx="48" cy="33" r="3.5" fill="#38bdf8" />
              <path
                d="M31 39 Q38 44 45 39"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
