import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

interface GameArtworkProps {
  src: string | null;
  alt: string;
  customCover?: 'echo' | 'star' | 'prism';
  accentFrom?: string;
  accentTo?: string;
  className?: string;
  imgClassName?: string;
  title?: string;
}

function EchoBlocksArt() {
  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#070b1a] via-[#0e1733] to-[#1e1140]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(56,189,248,0.28),transparent_55%),radial-gradient(circle_at_25%_80%,rgba(139,92,246,0.34),transparent_55%)]" />
      <svg viewBox="0 0 400 300" className="w-full h-full relative z-10" aria-hidden="true">
        <defs>
          <linearGradient id="ebBlue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="ebViolet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4].map((row) =>
          [0, 1, 2, 3, 4, 5].map((col) => {
            if ((row === 3 && col === 2) || (row === 4 && col === 3) || (row === 2 && col === 4)) return null;
            const x = 44 + col * 53;
            const y = 36 + row * 24;
            return (
              <rect
                key={`${row}-${col}`}
                x={x}
                y={y}
                width="45"
                height="16"
                rx="4"
                fill={(row + col) % 2 === 0 ? 'url(#ebBlue)' : 'url(#ebViolet)'}
                fillOpacity={0.9 - row * 0.1}
              />
            );
          })
        )}
        <path
          d="M200 248 L168 182 L212 138"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeDasharray="6 6"
          fill="none"
          opacity="0.7"
        />
        <circle cx="212" cy="138" r="10" fill="#e0f2fe" />
        <circle cx="212" cy="138" r="18" fill="#38bdf8" opacity="0.25" />
        <rect x="148" y="250" width="104" height="12" rx="6" fill="url(#ebBlue)" />
      </svg>
    </div>
  );
}

function StarSprintArt() {
  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-b from-[#060918] via-[#0c1029] to-[#1a103a]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.3),transparent_55%),radial-gradient(circle_at_75%_65%,rgba(168,85,247,0.28),transparent_55%)]" />
      <svg viewBox="0 0 400 300" className="w-full h-full relative z-10" aria-hidden="true">
        <defs>
          <linearGradient id="shipGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="50%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
          <linearGradient id="trailGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[
          [48, 42, 2], [112, 24, 1.5], [186, 56, 2.2], [272, 34, 1.8], [344, 62, 2.5],
          [78, 128, 1.6], [312, 118, 2], [134, 178, 1.4], [268, 198, 2.1], [62, 232, 1.8],
          [352, 240, 1.5], [220, 26, 1.6], [156, 108, 2.2],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 === 0 ? '#bae6fd' : '#ddd6fe'} opacity={0.85} />
        ))}
        <polygon points="104,74 134,62 146,88 122,102 98,92" fill="#1e294d" stroke="#818cf8" strokeWidth="1.5" />
        <polygon points="282,96 318,86 326,118 296,130 274,114" fill="#1b2345" stroke="#a78bfa" strokeWidth="1.5" />
        <polygon points="200,225 190,295 210,295" fill="url(#trailGrad)" />
        <polygon points="200,152 174,232 200,214 226,232" fill="url(#shipGrad)" />
        <circle cx="200" cy="196" r="5" fill="#070912" opacity="0.6" />
        <circle cx="242" cy="150" r="6" fill="#38bdf8" />
        <circle cx="242" cy="150" r="14" fill="#38bdf8" opacity="0.22" />
      </svg>
    </div>
  );
}

export function GameArtwork({
  src,
  alt,
  customCover,
  accentFrom = '#2563eb',
  accentTo = '#7c3aed',
  className = '',
  imgClassName = '',
  title,
}: GameArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (customCover === 'echo' || (!src && customCover)) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        {customCover === 'star' ? <StarSprintArt /> : <EchoBlocksArt />}
      </div>
    );
  }

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-center p-6 text-center ${className}`}
        style={{
          background: `linear-gradient(135deg, ${accentFrom}33 0%, #0d1120 55%, ${accentTo}38 100%)`,
        }}
      >
        <Gamepad2 className="w-10 h-10 text-sky-300/80 mb-2" />
        {title && <span className="font-display text-sm font-bold text-slate-200">{title}</span>}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0a0e1d] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
        loading="lazy"
      />
    </div>
  );
}
