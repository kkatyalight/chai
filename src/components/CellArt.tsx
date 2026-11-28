"use client";

import { useId, type ReactNode } from "react";
import { content, type Tea } from "@/lib/types";
import { asset } from "@/lib/asset";

type MotifProps = { a: string; b: string; c: string; k: string; uid: string };

function spiralPath(cx: number, cy: number, turns: number, maxR: number) {
  let d = "";
  const steps = turns * 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * turns * Math.PI * 2;
    const r = 4 + t * maxR;
    const x = cx + r * Math.cos(ang);
    const y = cy + r * Math.sin(ang);
    d += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1) + " ";
  }
  return d;
}

function Flower({ x, y, s, c, k }: { x: number; y: number; s: number; c: string; k: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="0" cy="-11" rx="6" ry="11" fill={c} opacity=".95" transform={`rotate(${r})`} />
      ))}
      <circle r="4" fill={k} opacity=".8" />
    </g>
  );
}

const motifs: Record<string, (p: MotifProps) => ReactNode> = {
  rocks: ({ c, k }) => (
    <g>
      <circle cx="140" cy="76" r="28" fill={c} opacity=".95" />
      <path d="M0 240 V150 L45 100 L80 140 L120 84 L170 150 L200 120 V240Z" fill={k} opacity=".35" />
      <path d="M0 240 V182 L50 140 L90 176 L140 130 L200 186 V240Z" fill={k} opacity=".55" />
      <path d="M0 240 V212 L60 192 L120 212 L200 196 V240Z" fill={k} opacity=".85" />
      <path d="M40 160 l10 14 M60 176 l-8 10 M130 150 l8 14 M150 170 l-6 12" stroke={c} strokeWidth="2" opacity=".6" />
    </g>
  ),
  lotus: ({ c, k }) => (
    <g>
      {[-72, -48, -24, 0, 24, 48, 72].map((r) => (
        <ellipse key={r} cx="100" cy="118" rx="14" ry="50" fill={c} opacity={0.35 + (1 - Math.abs(r) / 90) * 0.55} stroke={k} strokeOpacity=".4" transform={`rotate(${r} 100 168)`} />
      ))}
      <circle cx="100" cy="168" r="9" fill={k} opacity=".8" />
      {[196, 210, 224].map((y, i) => (
        <path key={y} d={`M${30 + i * 10} ${y} q18 -8 36 0 t36 0 t36 0`} stroke={c} strokeWidth="2" fill="none" opacity=".5" />
      ))}
    </g>
  ),
  ripples: ({ c, k }) => (
    <g>
      <circle cx="100" cy="122" r="96" fill={k} opacity=".25" />
      {[18, 36, 54, 72, 90].map((r) => (
        <circle key={r} cx="100" cy="122" r={r} fill="none" stroke={c} strokeWidth="2" opacity={0.9 - r / 120} />
      ))}
      <path d="M26 122 q18 -34 37 0 t37 0 t37 0 t37 0" stroke={c} strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="162" cy="106" r="3.5" fill={k} />
    </g>
  ),
  spiral: ({ c, k }) => (
    <g>
      <path d={spiralPath(100, 120, 3.2, 74)} stroke={k} strokeOpacity=".5" strokeWidth="14" strokeLinecap="round" fill="none" />
      <path d={spiralPath(100, 120, 3.2, 74)} stroke={c} strokeWidth="6" strokeLinecap="round" fill="none" />
      {[
        [36, 54],
        [156, 70],
        [60, 200],
        [150, 190],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3 + (i % 2) * 2} fill={c} opacity=".8" />
      ))}
    </g>
  ),
  moon: ({ c, k }) => (
    <g>
      <path d="M118 52 A60 60 0 1 0 152 160 A46 46 0 1 1 118 52 Z" fill={c} />
      {[
        [42, 56, 2.5],
        [160, 40, 2],
        [150, 190, 3],
        [34, 180, 2],
        [80, 30, 1.8],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={c} opacity=".9" />
      ))}
      <path d="M60 232 V210 H140 V232" fill={k} opacity=".6" />
    </g>
  ),
  needles: ({ c, k }) => (
    <g>
      {Array.from({ length: 15 }).map((_, i) => {
        const x = 18 + i * 12.2;
        const h = 90 + Math.sin(i * 1.7) * 30 + (7 - Math.abs(i - 7)) * 6;
        return (
          <g key={i}>
            <line x1={x} y1={228} x2={x + (i - 7) * 1.2} y2={228 - h} stroke={c} strokeWidth="4" strokeLinecap="round" opacity=".95" />
            <circle cx={x + (i - 7) * 1.2} cy={228 - h} r="3" fill="#fff" opacity=".9" />
          </g>
        );
      })}
      <circle cx="100" cy="120" r="70" fill={c} opacity=".12" />
      <path d="M0 222 H200" stroke={k} strokeOpacity=".5" strokeWidth="6" />
    </g>
  ),
  smoke: ({ c, k }) => (
    <g>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${70 + i * 30} 232 C${40 + i * 30} 190 ${110 + i * 25} 170 ${76 + i * 30} 130 S${112 + i * 22} 70 ${84 + i * 30} 30`}
          stroke={i === 1 ? c : "#e8e0d8"}
          strokeOpacity={i === 1 ? 0.95 : 0.4}
          strokeWidth={i === 1 ? 7 : 5}
          strokeLinecap="round"
          fill="none"
        />
      ))}
      <path d="M100 236 C60 220 80 190 100 160 C106 190 140 200 130 224 C124 236 110 238 100 236Z" fill={c} />
      <path d="M100 236 C84 226 92 208 100 196 C108 212 118 222 110 234Z" fill="#fff3b0" />
      <circle cx="36" cy="46" r="2" fill={c} />
      <circle cx="166" cy="70" r="2.5" fill={c} />
    </g>
  ),
  rings: ({ c, k }) => (
    <g>
      {Array.from({ length: 9 }).map((_, i) => (
        <ellipse key={i} cx="100" cy="122" rx={10 + i * 11} ry={10 + i * 11 - (i % 3)} fill="none" stroke={i % 2 ? c : k} strokeOpacity={i % 2 ? 0.7 : 0.55} strokeWidth={i % 2 ? 2 : 3.5} />
      ))}
      <path d="M100 122 L170 70" stroke={k} strokeWidth="2.5" strokeOpacity=".7" />
      <circle cx="100" cy="122" r="6" fill={c} />
      <rect x="84" y="106" width="32" height="32" fill="none" stroke={c} strokeWidth="2" opacity=".6" />
    </g>
  ),
  orchid: ({ c, k }) => (
    <g>
      <path d="M40 232 C60 150 90 100 150 40" stroke={k} strokeOpacity=".7" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M70 232 C100 190 130 180 170 190 M80 232 C70 180 90 150 80 110" stroke={c} strokeOpacity=".8" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Flower x={150} y={46} s={1.2} c={c} k={k} />
      <Flower x={116} y={78} s={1.4} c={c} k={k} />
      <Flower x={84} y={116} s={1.6} c={c} k={k} />
      <circle cx="30" cy="40" r="3" fill={c} opacity=".8" />
      <circle cx="172" cy="150" r="2.5" fill={c} opacity=".8" />
    </g>
  ),
  weave: ({ c, k, uid }) => (
    <g>
      <defs>
        <pattern id={`${uid}-w`} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="26" height="26" fill="none" />
          <rect x="0" y="0" width="13" height="13" fill={k} opacity=".4" />
          <rect x="13" y="13" width="13" height="13" fill={k} opacity=".4" />
          <path d="M0 13 H26 M13 0 V26" stroke={c} strokeOpacity=".6" strokeWidth="2" />
        </pattern>
      </defs>
      <rect width="200" height="240" fill={`url(#${uid}-w)`} />
      <circle cx="100" cy="122" r="36" fill={k} opacity=".8" />
      <text x="100" y="138" textAnchor="middle" fontSize="44" fill={c} fontFamily="'Noto Serif SC', serif">六</text>
      <path d="M20 40 q8 -8 14 0 q-6 10 -14 0z M170 200 q8 -8 14 0 q-6 10 -14 0z" fill="#9cc26a" />
    </g>
  ),
  peaks: ({ c, k }) => (
    <g>
      <path d="M0 240 V120 L30 56 L60 130 L100 30 L140 120 L170 66 L200 140 V240Z" fill={k} opacity=".5" />
      <path d="M0 240 V170 L40 110 L78 168 L120 96 L170 168 L200 130 V240Z" fill={k} opacity=".75" />
      {[40, 120, 190].map((y, i) => (
        <ellipse key={y} cx={60 + i * 50} cy={y + 50 - i * 4} rx="90" ry="12" fill={c} opacity={0.35 + i * 0.1} />
      ))}
      {[28, 52, 150, 172].map((x, i) => (
        <path key={x} d={`M${x} 222 l-9 -24 h6 l-8 -20 h6 l-7 -18 l7 18 h6 l-8 20 h6 z`} fill={k} />
      ))}
    </g>
  ),
  leaves: ({ c, k }) => (
    <g>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${18 + i * 6} ${62 + i * 36}) rotate(-8)`}>
          <path d="M0 0 C20 -16 110 -16 168 0 C110 16 20 16 0 0Z" fill={c} opacity={0.9 - i * 0.08} />
          <path d="M4 0 H160" stroke={k} strokeWidth="1.8" strokeOpacity=".6" />
        </g>
      ))}
      <path d="M0 24 q30 -14 60 0" stroke={k} strokeOpacity=".4" strokeWidth="3" fill="none" />
    </g>
  ),
  buds: ({ c, k }) => (
    <g>
      <rect x="0" y="150" width="200" height="90" fill={c} opacity=".35" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const x = 30 + i * 23;
        const up = i % 2 ? 70 : 110;
        return (
          <g key={i}>
            <path d={`M${x} ${up} q-5 0 -5 12 v24 q0 6 5 6 q5 0 5 -6 v-24 q0 -12 -5 -12z`} fill="#f3f0dc" stroke={k} strokeOpacity=".4" />
            <path d={`M${x} ${up + 4} v36`} stroke={c} strokeWidth="1.5" opacity=".8" />
          </g>
        );
      })}
      {[170, 188, 206].map((y) => (
        <path key={y} d={`M0 ${y} q25 -10 50 0 t50 0 t50 0 t50 0`} stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />
      ))}
    </g>
  ),
  jasmine: ({ c, k }) => (
    <g>
      <path d="M20 220 C60 170 80 120 150 40" stroke={k} strokeOpacity=".5" strokeWidth="3.5" fill="none" />
      <ellipse cx="60" cy="170" rx="16" ry="8" fill={k} opacity=".45" transform="rotate(-40 60 170)" />
      <ellipse cx="110" cy="100" rx="16" ry="8" fill={k} opacity=".45" transform="rotate(-50 110 100)" />
      <Flower x={150} y={44} s={1.6} c={c} k="#e9c24a" />
      <Flower x={104} y={118} s={1.9} c={c} k="#e9c24a" />
      <Flower x={58} y={188} s={1.5} c={c} k="#e9c24a" />
      {[
        [150, 170, 9],
        [172, 112, 6],
        [34, 90, 7],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff" stroke={k} strokeOpacity=".3" />
      ))}
    </g>
  ),
  frost: ({ c, k }) => (
    <g stroke={c} strokeLinecap="round" fill="none">
      <g transform="translate(100 124)" strokeWidth="4">
        {[0, 60, 120, 180, 240, 300].map((r) => (
          <g key={r} transform={`rotate(${r})`}>
            <path d="M0 0 V-70" />
            <path d="M0 -30 L-16 -46 M0 -30 L16 -46 M0 -52 L-11 -64 M0 -52 L11 -64" strokeWidth="3" />
          </g>
        ))}
      </g>
      <circle cx="100" cy="124" r="86" strokeWidth="1.5" strokeDasharray="3 8" opacity=".8" />
      <path d="M0 240 V204 L40 180 L70 200 L110 168 L160 198 L200 176 V240Z" fill={k} stroke="none" opacity=".45" />
    </g>
  ),
  comb: ({ c, k }) => (
    <g>
      <path d="M40 130 C30 70 70 52 82 92 C80 30 126 20 126 80 C140 40 180 60 160 120 C150 150 60 160 40 130Z" fill={c} />
      <path d="M62 100 q4 -26 20 -8 M100 90 q-4 -34 22 -10 M134 100 q6 -26 18 -4" stroke="#fff" strokeOpacity=".5" strokeWidth="3" fill="none" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${40 + i * 24} 232 q${10 - i * 4} -40 ${0} -64`} stroke={k} strokeOpacity=".45" strokeWidth="4" fill="none" strokeLinecap="round" />
      ))}
      <circle cx="72" cy="170" r="4" fill={k} />
    </g>
  ),
};

type Props = { tea: Tea; state?: "locked" | "open" | "done"; className?: string };

export default function CellArt({ tea, state = "locked", className }: Props) {
  const uid = useId().replace(/:/g, "");
  const { motif, palette, image } = tea.design;
  const d = content.shapes[tea.shape] ?? content.shapes.circle;
  const [a, b, c, k] = palette;
  const Motif = motif ? motifs[motif] : undefined;

if (image) {
  return (
    <img 
      src={asset(image)} 
      alt={tea.name} 
      className={className} 
      style={{ objectFit: "contain", width: "100%", height: "100%" }} 
      draggable={false} 
    />
  );
}

  return (
    <svg viewBox="0 0 200 240" className={className} style={{ width: "100%", height: "100%", overflow: "visible" }} role="img" aria-label={tea.name}>
      <defs>
        <clipPath id={`${uid}-c`}>
          <path d={d} />
        </clipPath>
        <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        <radialGradient id={`${uid}-h`} cx="0.3" cy="0.2" r="0.9">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </radialGradient>
      </defs>
      <path d={d} fill="#000" opacity=".4" transform="translate(5 9)" />
      <g clipPath={`url(#${uid}-c)`}>
        <rect width="200" height="240" fill={`url(#${uid}-g)`} />
        {Motif ? Motif({ a, b, c, k, uid }) : null}
        <rect width="200" height="240" fill={`url(#${uid}-h)`} />
      </g>
      <path d={d} fill="none" stroke={c} strokeWidth="3" strokeOpacity=".9" />
      <path d={d} fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="1.6" strokeDasharray="5 6" transform="translate(100 120) scale(.93) translate(-100 -120)" />
      {state === "done" && (
        <g transform="translate(150 20)">
          <circle r="15" fill="#2f6b3a" stroke="#f6e7b0" strokeWidth="2" />
          <path d="M-7 0 l5 6 l9 -11" stroke="#f6e7b0" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}
