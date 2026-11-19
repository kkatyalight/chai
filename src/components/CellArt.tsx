"use client";

import { useId, type ReactNode } from "react";
import { content, type Tea } from "@/lib/types";

type MotifProps = { a: string; b: string; c: string; k: string; uid: string };

/* ───────────────────────── Мелкие строительные блоки ───────────────────────── */

function Leaf({
  x,
  y,
  s = 1,
  rot = 0,
  fill,
  rib = "#ffffff",
  op = 1,
}: {
  x: number;
  y: number;
  s?: number;
  rot?: number;
  fill: string;
  rib?: string;
  op?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
      <path d="M0 0 C24 -14 70 -16 104 0 C70 16 24 14 0 0 Z" fill={fill} />
      <path d="M4 0 H100" stroke={rib} strokeWidth="1.5" strokeOpacity=".5" fill="none" />
      {[20, 38, 56, 74].map((t) => (
        <path key={t} d={`M${t} 0 l12 -7 M${t} 0 l12 7`} stroke={rib} strokeWidth="0.9" strokeOpacity=".28" fill="none" />
      ))}
    </g>
  );
}

function Bud({
  x,
  y,
  s = 1,
  rot = 0,
  fill = "#f6f1e2",
  vein = "#c9a2c9",
}: {
  x: number;
  y: number;
  s?: number;
  rot?: number;
  fill?: string;
  vein?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C-8 -24 -4 -52 0 -74 C4 -52 8 -24 0 0 Z" fill={fill} />
      <path d="M0 -6 C-3 -28 -1 -52 0 -70" stroke={vein} strokeWidth="1.5" strokeOpacity=".65" fill="none" />
      {[-16, -34, -52].map((t, i) => (
        <g key={t} stroke="#fff" strokeWidth="0.9" strokeOpacity=".4">
          <path d={`M0 ${t} l-${7 - i} -${6 - i}`} />
          <path d={`M0 ${t} l${7 - i} -${6 - i}`} />
        </g>
      ))}
    </g>
  );
}

function Flake({ x, y, r, color, op = 0.9 }: { x: number; y: number; r: number; color: string; op?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth={r / 7} strokeLinecap="round" opacity={op} fill="none">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d={`M0 ${-r} V${r}`} />
          <path d={`M0 ${-r * 0.55} l${r * 0.28} ${-r * 0.28} M0 ${-r * 0.55} l${-r * 0.28} ${-r * 0.28}`} />
          <path d={`M0 ${r * 0.55} l${r * 0.28} ${r * 0.28} M0 ${r * 0.55} l${-r * 0.28} ${r * 0.28}`} />
        </g>
      ))}
    </g>
  );
}

function Sparkle({ x, y, r, color, op = 0.9 }: { x: number; y: number; r: number; color: string; op?: number }) {
  return (
    <path
      d={`M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`}
      fill={color}
      opacity={op}
    />
  );
}

function Ball({ x, y, r, fill, hi = "#fff" }: { x: number; y: number; r: number; fill: string; hi?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} />
      <path d={`M${x - r * 0.55} ${y - r * 0.15} a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 1.1} ${-r * 0.4}`} stroke={hi} strokeOpacity=".35" strokeWidth={r / 5} fill="none" strokeLinecap="round" />
    </g>
  );
}

/* ───────────────────────── Мотивы ───────────────────────── */

const motifs: Record<string, (p: MotifProps) => ReactNode> = {
  /* 1 · шу пуэр — спрессованный блин */
  pressed: ({ c, k }) => (
    <g>
      {Array.from({ length: 34 }).map((_, i) => {
        const ang = (i / 34) * Math.PI * 2;
        const ring = 32 + (i % 5) * 16;
        const x = 100 + Math.cos(ang) * ring;
        const y = 122 + Math.sin(ang) * ring * 0.86;
        return (
          <ellipse
            key={i}
            cx={x.toFixed(1)}
            cy={y.toFixed(1)}
            rx={9 + (i % 3) * 4}
            ry={3.1}
            fill={i % 3 === 0 ? "#ffffff" : c}
            opacity={i % 2 ? 0.18 : 0.32}
            transform={`rotate(${Math.round((ang * 180) / Math.PI + 22)} ${x.toFixed(1)} ${y.toFixed(1)})`}
          />
        );
      })}
      <ellipse cx="100" cy="122" rx="72" ry="62" fill="none" stroke={k} strokeOpacity=".4" strokeWidth="2.5" />
      <ellipse cx="100" cy="122" rx="48" ry="41" fill="none" stroke={k} strokeOpacity=".28" strokeWidth="2" />
      <ellipse cx="100" cy="124" rx="27" ry="22" fill={k} opacity=".5" />
      <ellipse cx="100" cy="119" rx="18" ry="14" fill={c} opacity=".3" />
      <path d="M34 110 a68 58 0 0 1 130 -4" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),

  /* 2 · е шен цзы бай — пурпурный дикорос */
  purplebuds: ({ c, k }) => (
    <g>
      <Leaf x={10} y={186} s={0.95} rot={-36} fill="#6b3a78" rib="#efdcf4" op={0.85} />
      <Leaf x={196} y={198} s={0.85} rot={-146} fill="#7b4788" rib="#efdcf4" op={0.7} />
      <Leaf x={26} y={128} s={0.72} rot={-24} fill="#54305f" rib="#d9c3e2" op={0.6} />
      <Bud x={72} y={212} s={1.25} rot={-9} fill="#e9dcf0" vein="#9b5aa8" />
      <Bud x={112} y={220} s={1.5} rot={3} fill="#f4eef6" vein="#8a4a9c" />
      <Bud x={150} y={206} s={1.1} rot={13} fill="#e4d5ec" vein="#9b5aa8" />
      {Array.from({ length: 22 }).map((_, i) => (
        <circle key={i} cx={18 + ((i * 47) % 168)} cy={40 + ((i * 71) % 120)} r={1.4 + (i % 3) * 0.7} fill="#fff" opacity={0.35} />
      ))}
      <circle cx="100" cy="46" r="26" fill={c} opacity=".16" />
      <path d="M0 234 q50 -18 100 0 t100 0" stroke={k} strokeOpacity=".35" strokeWidth="6" fill="none" />
    </g>
  ),

  /* 3 · шуй сян лао цун — старый куст и мох */
  oldtree: ({ c, k }) => (
    <g>
      {[
        [100, 106, 74],
        [100, 140, 82],
        [100, 172, 70],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={r} ry={27} fill="#4a5a2e" opacity={0.55 - i * 0.08} />
          <path d={`M${x - r + 12} ${y + 9} q${r / 2} -14 ${r - 12} 0`} stroke={c} strokeOpacity=".3" strokeWidth="2.4" fill="none" />
        </g>
      ))}
      <path d="M82 236 C80 214 86 202 84 190 H116 C114 202 120 214 118 236 Z" fill={k} opacity=".85" />
      <path d="M90 232 C89 214 93 204 92 192 M108 232 C109 214 105 204 106 192" stroke={c} strokeOpacity=".28" strokeWidth="1.8" fill="none" />
      <ellipse cx="100" cy="192" rx="20" ry="7" fill={c} opacity=".35" />
      {[6, 11, 16].map((r) => (
        <ellipse key={r} cx="100" cy="192" rx={r} ry={r * 0.34} fill="none" stroke={k} strokeOpacity=".5" strokeWidth="1.2" />
      ))}
      {[
        [52, 180],
        [76, 198],
        [128, 198],
        [150, 178],
        [100, 118],
        [62, 140],
        [140, 138],
      ].map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={10 + (i % 3) * 4} ry={5 + (i % 2) * 2} fill="#8fae52" opacity={0.5} />
          <ellipse cx={x - 2} cy={y - 1} rx={4.5} ry={2.2} fill="#cfe08a" opacity={0.4} />
        </g>
      ))}
    </g>
  ),

  /* 4 · шуй цзин хун ган — золотые почки на склонах */
  goldbuds: ({ c, k }) => (
    <g>
      <path d="M0 240 V156 L44 104 L82 148 L120 86 L158 140 L200 108 V240 Z" fill={k} opacity=".4" />
      <path d="M0 240 V190 L48 150 L92 188 L136 144 L200 186 V240 Z" fill={k} opacity=".6" />
      {[
        [44, 176, -8, 0.9],
        [76, 196, 4, 1.1],
        [112, 172, -5, 0.85],
        [146, 194, 9, 1],
      ].map(([x, y, r, s], i) => (
        <g key={i}>
          <path d={`M${x} ${y} v${-26 * (s as number)}`} stroke="#8a5a2a" strokeWidth="2.4" strokeLinecap="round" opacity=".8" />
          <Bud x={x as number} y={y as number} s={s as number} rot={r as number} fill="#f2c464" vein={c} />
        </g>
      ))}
      <circle cx="150" cy="52" r="24" fill={c} opacity=".55" />
      <circle cx="150" cy="52" r="34" fill={c} opacity=".18" />
      {Array.from({ length: 5 }).map((_, i) => (
        <path key={i} d={`M${-10 + i * 46} ${56 + i * 9} q22 -10 44 0 t44 0`} stroke="#fff" strokeOpacity=".14" strokeWidth="3" fill="none" />
      ))}
    </g>
  ),

  /* 5 · шуй цзин бай ган — туман и белые почки */
  mistbuds: ({ c, k }) => (
    <g>
      {[70, 104, 138, 172].map((y, i) => (
        <g key={y} opacity={0.16 + i * 0.07}>
          <ellipse cx={44 + i * 26} cy={y} rx={92 - i * 6} ry={15} fill="#fff" />
        </g>
      ))}
      {[
        [56, 214, -12, 1.15],
        [100, 224, 2, 1.4],
        [144, 212, 14, 1.05],
      ].map(([x, y, r, s], i) => (
        <g key={i}>
          <path d={`M${x} ${y + 6} q-${6 + i * 2} -${22} -${2 + i} -${40}`} stroke={k} strokeOpacity=".3" strokeWidth="2" fill="none" />
          <Bud x={x as number} y={y as number} s={s as number} rot={r as number} fill="#fdfaf2" vein="#c9d2bd" />
        </g>
      ))}
      <path d="M0 234 q50 -16 100 -2 t100 -6" stroke={k} strokeOpacity=".28" strokeWidth="7" fill="none" />
      <circle cx="100" cy="58" r="30" fill={c} opacity=".18" />
      <Flake x={44} y={56} r={12} color="#fff" op={0.4} />
      <Flake x={156} y={78} r={9} color="#fff" op={0.3} />
    </g>
  ),

  /* 6 · лао ча ван — угли в кувшине выдержки */
  charcoal: ({ c, k }) => (
    <g>
      <ellipse cx="100" cy="206" rx="86" ry="30" fill={c} opacity=".2" />
      <ellipse cx="100" cy="206" rx="52" ry="18" fill="#ff8a3c" opacity=".28" />
      <ellipse cx="100" cy="206" rx="26" ry="9" fill="#ffc46a" opacity=".4" />
      {[
        [52, 176, 15],
        [92, 166, 18],
        [136, 178, 14],
        [70, 136, 13],
        [112, 128, 16],
        [150, 140, 11],
        [96, 96, 12],
      ].map(([x, y, r], i) => (
        <Ball key={i} x={x} y={y} r={r} fill={i % 2 ? "#4a2c14" : "#3a2110"} hi={c} />
      ))}
      {Array.from({ length: 16 }).map((_, i) => (
        <circle key={i} cx={24 + ((i * 41) % 156)} cy={36 + ((i * 57) % 96)} r={1.2 + (i % 3) * 0.6} fill={c} opacity={0.5} />
      ))}
      <path d="M28 78 q30 -26 60 -6 t84 -18" stroke={c} strokeOpacity=".16" strokeWidth="4" fill="none" />
    </g>
  ),

  /* 7 · цзюнь шань инь чжэнь — танец игл в стакане */
  dance: ({ c, k }) => (
    <g>
      <rect x="0" y="132" width="200" height="108" fill={c} opacity=".35" />
      {[150, 172, 194, 216].map((y, i) => (
        <path key={y} d={`M-4 ${y} q26 -${8 + i * 2} 52 0 t52 0 t52 0 t52 0`} stroke="#fff" strokeOpacity={0.42 - i * 0.06} strokeWidth="2.4" fill="none" />
      ))}
      {[
        [58, 214, 1.25, -3],
        [84, 224, 1.5, 2],
        [110, 210, 1.15, -6],
        [136, 222, 1.35, 5],
      ].map(([x, y, s, r], i) => (
        <Bud key={i} x={x as number} y={y as number} s={s as number} rot={r as number} fill="#fbf3d2" vein={c} />
      ))}
      {[
        [64, 96, 0.7, -14],
        [128, 84, 0.62, 12],
      ].map(([x, y, s, r], i) => (
        <Bud key={i} x={x as number} y={y as number} s={s as number} rot={r as number} fill="#fff8dc" vein={c} />
      ))}
      <path d="M40 60 v-22 M40 38 l-6 8 M40 38 l6 8" stroke="#fff" strokeOpacity=".55" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M160 34 v22 M160 56 l-6 -8 M160 56 l6 -8" stroke="#fff" strokeOpacity=".55" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <ellipse cx="100" cy="132" rx="72" ry="9" fill="#fff" opacity=".28" />
      <path d="M28 132 h144" stroke={k} strokeOpacity=".25" strokeWidth="2" />
    </g>
  ),

  /* 8 · кабусеча — теневой навес над полем */
  shade: ({ c, k }) => (
    <g>
      <defs>
        <pattern id="net" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M0 0 H18 M0 0 V18" stroke={k} strokeOpacity=".38" strokeWidth="1.6" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="200" height="112" fill="url(#net)" />
      <rect x="0" y="0" width="200" height="112" fill={k} opacity=".22" />
      <path d="M0 112 H200" stroke={c} strokeOpacity=".6" strokeWidth="3" />
      <path d="M0 104 q50 12 100 0 t100 0" stroke={c} strokeOpacity=".35" strokeWidth="2" fill="none" />
      {[140, 170, 200].map((y, r) =>
        Array.from({ length: 7 }).map((_, i) => {
          const x = 14 + i * 29;
          return (
            <g key={`${y}-${i}`}>
              <path d={`M${x} ${y + 14} C${x - 12} ${y - 6} ${x + 12} ${y - 10} ${x + 22} ${y + 2} C${x + 12} ${y + 12} ${x + 2} ${y + 16} ${x} ${y + 14} Z`} fill={c} opacity={0.55 - r * 0.1} />
              <path d={`M${x - 6} ${y + 12} q14 -8 30 0`} stroke="#eaf7c9" strokeOpacity=".35" strokeWidth="1.6" fill="none" />
            </g>
          );
        }),
      )}
      <path d="M0 226 H200" stroke={k} strokeOpacity=".4" strokeWidth="6" />
      {[76, 96].map((x, i) => (
        <path key={x} d={`M${x} 60 V22`} stroke="#fff" strokeOpacity={i ? 0.25 : 0.4} strokeWidth="2" strokeDasharray="6 5" />
      ))}
      <Sparkle x={150} y={40} r={9} color="#fff" op={0.35} />
    </g>
  ),

  /* 9 · хэй ча цзинь хуа — кирпич с золотыми цветами */
  goldenflowers: ({ c, k }) => (
    <g>
      {[40, 74, 108, 142, 176].map((y, i) => (
        <g key={y}>
          <path d={`M6 ${y} H194`} stroke={k} strokeOpacity={i % 2 ? 0.22 : 0.34} strokeWidth={i % 2 ? 2 : 3} />
          <path d={`M6 ${y - 6} q40 5 92 0 t96 3`} stroke="#fff" strokeOpacity=".06" strokeWidth="4" fill="none" />
        </g>
      ))}
      {Array.from({ length: 40 }).map((_, i) => (
        <ellipse
          key={i}
          cx={12 + ((i * 37) % 176)}
          cy={32 + ((i * 53) % 176)}
          rx={5 + (i % 4) * 2}
          ry={1.6}
          fill={k}
          opacity={0.28}
          transform={`rotate(${(i * 47) % 180} ${12 + ((i * 37) % 176)} ${32 + ((i * 53) % 176)})`}
        />
      ))}
      {[
        [46, 68],
        [100, 96],
        [154, 68],
        [72, 152],
        [130, 152],
        [100, 190],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={7 + (i % 3)} fill={c} opacity=".9" />
          <circle cx={x} cy={y} r={3 + (i % 2)} fill="#fff6cf" opacity=".9" />
          {Array.from({ length: 6 }).map((_, j) => {
            const a = (j / 6) * Math.PI * 2;
            return <circle key={j} cx={x + Math.cos(a) * 11} cy={y + Math.sin(a) * 11} r="1.6" fill={c} opacity=".7" />;
          })}
          <circle cx={x} cy={y} r={16 + (i % 3) * 3} fill={c} opacity=".14" />
        </g>
      ))}
    </g>
  ),

  /* 10 · ао фу хоу — хвост феникса над Фэнхуаншанем */
  phoenixplume: ({ c, k }) => (
    <g>
      {[-62, -42, -21, 0, 21, 42, 62].map((a, i) => (
        <g key={a} transform={`translate(100 234) rotate(${a})`}>
          <path d="M0 0 C-9 -56 -7 -116 0 -168 C7 -116 9 -56 0 0 Z" fill={i % 2 ? c : "#e9f0cd"} opacity={0.5 - Math.abs(i - 3) * 0.06} />
          <path d="M0 -24 V-158" stroke={k} strokeOpacity=".32" strokeWidth="1.6" />
          {[-60, -96, -130].map((t) => (
            <path key={t} d={`M0 ${t} l-7 -6 M0 ${t} l7 -6`} stroke={k} strokeOpacity=".22" strokeWidth="1.4" />
          ))}
          <ellipse cx="0" cy="-128" rx="8.5" ry="14" fill={k} opacity=".6" />
          <ellipse cx="0" cy="-130" rx="4.2" ry="7" fill={c} opacity=".95" />
        </g>
      ))}
      <path d="M0 240 V214 L36 190 L64 210 L92 184 L120 208 L146 190 L200 216 V240 Z" fill={k} opacity=".5" />
      <circle cx="100" cy="224" r="15" fill={c} opacity=".75" />
      <circle cx="100" cy="224" r="7" fill="#fff6cf" opacity=".5" />
    </g>
  ),

  /* 11 · да ю линь — террасы на высоте 2200 м */
  terrace: ({ c, k }) => (
    <g>
      <path d="M100 8 L142 96 L186 84 L164 132 L196 168 L148 176 L156 236 L100 200 L44 236 L52 176 L4 168 L36 132 L14 84 L58 96 Z" fill={k} opacity=".3" />
      {[56, 82, 108, 134, 160, 186].map((y, i) => (
        <g key={y}>
          <path d={`M${18 + i * 4} ${y} q${40 - i * 2} -${10} ${82 - i * 5} 0 t${82 - i * 5} 0`} stroke="#fff" strokeOpacity={0.5 - i * 0.05} strokeWidth={2.6} fill="none" />
          <path d={`M${22 + i * 4} ${y + 8} q${38 - i * 2} -${9} ${78 - i * 5} 0 t${78 - i * 5} 0`} stroke={c} strokeOpacity={0.3} strokeWidth={1.8} fill="none" />
        </g>
      ))}
      <path d="M0 44 q52 -22 104 0 t96 -6 v22 H0 Z" fill="#fff" opacity=".85" />
      <path d="M0 62 q60 16 120 2 t80 -8" stroke="#fff" strokeOpacity=".5" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M100 6 L118 62 L100 48 L82 62 Z" fill="#fff" opacity=".9" />
      <Flake x={44} y={112} r={11} color="#fff" op={0.5} />
      <Flake x={160} y={92} r={8} color="#fff" op={0.4} />
      <Sparkle x={100} y={116} r={7} color={c} op={0.5} />
    </g>
  ),

  /* 12 · габа аметист — грани кристалла */
  amethyst: ({ c, k }) => (
    <g>
      <path d="M100 20 L156 58 L172 122 L136 224 H64 L28 122 L44 58 Z" fill={c} opacity=".22" />
      <path d="M100 20 L156 58 L100 128 L44 58 Z" fill="#fff" opacity=".14" />
      <path d="M100 128 L172 122 L136 224 Z" fill={k} opacity=".4" />
      <path d="M100 128 L28 122 L64 224 Z" fill={k} opacity=".28" />
      <path d="M100 128 L100 224" stroke="#fff" strokeOpacity=".28" strokeWidth="2.4" />
      <path d="M44 58 L100 128 L156 58" stroke="#fff" strokeOpacity=".38" strokeWidth="2.2" fill="none" />
      <path d="M28 122 L172 122" stroke="#fff" strokeOpacity=".2" strokeWidth="2" />
      {[
        [100, 52, 12],
        [64, 100, 8],
        [140, 96, 9],
        [100, 168, 10],
        [72, 190, 6],
        [132, 186, 6],
      ].map(([x, y, r], i) => (
        <Sparkle key={i} x={x} y={y} r={r} color="#fff" op={0.5 - i * 0.05} />
      ))}
      <ellipse cx="100" cy="226" rx="72" ry="14" fill={c} opacity=".18" />
      <path d="M40 216 q22 -14 44 0 t44 0 t40 -4" stroke={c} strokeOpacity=".3" strokeWidth="3" fill="none" />
    </g>
  ),

  /* 13 · лю бао — бамбуковая корзина с комками */
  bamboolumps: ({ c, k }) => (
    <g>
      <defs>
        <pattern id="weave" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="28" height="28" fill="none" />
          <path d="M0 7 H28 M0 21 H28" stroke={k} strokeOpacity=".35" strokeWidth="5" />
          <path d="M7 0 V28 M21 0 V28" stroke="#fff" strokeOpacity=".12" strokeWidth="3" />
        </pattern>
      </defs>
      <rect width="200" height="240" fill="url(#weave)" />
      {[
        [66, 120, 26],
        [122, 104, 22],
        [96, 158, 30],
        [146, 152, 20],
        [52, 168, 18],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <path
            d={`M${x - r} ${y} q${r * 0.4} ${-r} ${r} ${-r * 0.7} q${r * 0.7} ${-r * 0.2} ${r * 0.9} ${r * 0.4} q${r * 0.5} ${r * 0.7} ${-r * 0.4} ${r} q${-r} ${r * 0.4} ${-r * 1.5} ${-r * 0.7} Z`}
            fill="#3a2a18"
            opacity=".92"
          />
          <path d={`M${x - r * 0.6} ${y - r * 0.3} q${r * 0.5} ${-r * 0.4} ${r} ${-r * 0.1}`} stroke={c} strokeOpacity=".4" strokeWidth="2.4" fill="none" />
          {Array.from({ length: 4 }).map((_, j) => (
            <circle key={j} cx={x + ((j * 13) % r) - r * 0.4} cy={y + ((j * 17) % r) - r * 0.4} r={1.5} fill={c} opacity=".5" />
          ))}
        </g>
      ))}
      <path d="M0 42 q50 -18 100 -4 t100 -6" stroke={k} strokeOpacity=".35" strokeWidth="6" fill="none" />
      <path d="M0 208 q50 16 100 4 t100 6" stroke={k} strokeOpacity=".35" strokeWidth="6" fill="none" />
    </g>
  ),

  /* 14 · лао сун сяо чжун — сосна и дым */
  pinesmoke: ({ c, k }) => (
    <g>
      <path d="M92 238 V116 H108 V238 Z" fill={k} opacity=".8" />
      <path d="M96 234 V128 M104 234 V136" stroke={c} strokeOpacity=".22" strokeWidth="2" />
      {[74, 118, 162].map((y, i) => (
        <g key={y}>
          <path d={`M${100 - (60 - i * 9)} ${y} L100 ${y - 38} L${100 + (60 - i * 9)} ${y} Z`} fill="#2f5c33" opacity={0.8 - i * 0.14} />
          <path d={`M${100 - (52 - i * 9)} ${y - 4} L100 ${y - 30} L${100 + (52 - i * 9)} ${y - 4}`} stroke={c} strokeOpacity=".3" strokeWidth="2" fill="none" />
        </g>
      ))}
      <path d="M62 212 C46 178 86 162 68 130 S98 86 80 52" stroke="#e6ded2" strokeOpacity=".42" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M140 216 C124 184 160 166 142 134 S170 94 152 58" stroke="#cfc6ba" strokeOpacity=".26" strokeWidth="5" fill="none" strokeLinecap="round" />
      {[
        [64, 150],
        [140, 168],
        [118, 96],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4.5" fill="#e0a83c" opacity=".85" />
          <circle cx={x - 1.4} cy={y - 1.6} r="1.6" fill="#ffe6a8" opacity=".9" />
        </g>
      ))}
    </g>
  ),

  /* 15 · цзинь улун — вулкан и красноводные шарики */
  volcanicred: ({ c, k }) => (
    <g>
      <path d="M100 26 L128 92 L188 236 H12 Z L72 92 Z" fill={k} opacity=".55" />
      <path d="M100 26 L124 88 L164 236 H100 Z" fill="#fff" opacity=".06" />
      <path d="M78 92 q22 -14 44 0" stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".9" />
      <ellipse cx="100" cy="86" rx="26" ry="9" fill={c} opacity=".85" />
      <ellipse cx="100" cy="84" rx="15" ry="5" fill="#ffe6a8" opacity=".9" />
      {[
        [92, 128, 5],
        [108, 150, 6],
        [86, 166, 4],
        [114, 184, 5],
        [96, 198, 6],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <path d={`M${x} ${y} q${r} ${-r * 0.6} ${r * 1.4} 0`} stroke={c} strokeOpacity=".7" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx={x} cy={y} r={1.6} fill="#ffe6a8" opacity=".8" />
        </g>
      ))}
      {[
        [46, 214, 13],
        [76, 224, 11],
        [128, 222, 12],
        [158, 212, 10],
      ].map(([x, y, r], i) => (
        <Ball key={i} x={x} y={y} r={r} fill={i % 2 ? "#7a3a2a" : "#5e2a22"} hi={c} />
      ))}
      <path d="M0 236 H200" stroke={k} strokeOpacity=".6" strokeWidth="8" />
      {[30, 60, 150, 178].map((x, i) => (
        <path key={x} d={`M${x} ${44 + i * 8} q10 -12 20 0`} stroke="#fff" strokeOpacity=".2" strokeWidth="3" fill="none" />
      ))}
    </g>
  ),

  /* 16 · фэн сюэ хун юнь — метель */
  blizzard: ({ c, k }) => (
    <g>
      <Flake x={100} y={96} r={54} color="#fff" op={0.75} />
      <Flake x={100} y={96} r={30} color={c} op={0.55} />
      <Flake x={42} y={186} r={20} color="#fff" op={0.5} />
      <Flake x={162} y={176} r={16} color="#fff" op={0.42} />
      <Flake x={48} y={54} r={13} color="#fff" op={0.4} />
      <Flake x={158} y={44} r={10} color="#fff" op={0.34} />
      <path d="M-6 150 q40 -22 78 -4 t66 -18 t68 8" stroke={c} strokeOpacity=".55" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M-6 196 q46 -18 88 0 t60 -14 t64 10" stroke={c} strokeOpacity=".35" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M-6 220 q50 -14 100 2 t112 -6" stroke="#fff" strokeOpacity=".3" strokeWidth="5" fill="none" strokeLinecap="round" />
      {Array.from({ length: 18 }).map((_, i) => (
        <circle key={i} cx={10 + ((i * 47) % 182)} cy={16 + ((i * 83) % 200)} r={1.2 + (i % 3) * 0.8} fill="#fff" opacity={0.5} />
      ))}
      <circle cx="100" cy="96" r="9" fill={c} opacity=".8" />
    </g>
  ),
};

type Props = { tea: Tea; state?: "sealed" | "locked" | "open" | "done"; className?: string };

export default function CellArt({ tea, state = "locked", className }: Props) {
  const uid = useId().replace(/:/g, "");
  const { shape, motif, palette, image } = tea.design;
  const d = content.shapes[shape] ?? content.shapes.circle;
  const [a, b, c, k] = palette;
  const Motif = motifs[motif];

  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt={tea.name} className={className} style={{ objectFit: "contain", width: "100%", height: "100%" }} draggable={false} />;
  }

  return (
    <svg
      viewBox="0 0 200 240"
      className={className}
      style={{ width: "100%", height: "100%", overflow: "visible" }}
      role="img"
      aria-label={tea.name}
      data-state={state}
    >
      <defs>
        <clipPath id={`${uid}-c`}>
          <path d={d} />
        </clipPath>
        <linearGradient id={`${uid}-g`} x1="0.1" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        <radialGradient id={`${uid}-h`} cx="0.3" cy="0.18" r="0.95">
          <stop offset="0" stopColor="#fff" stopOpacity=".3" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".34" />
        </radialGradient>
        <radialGradient id={`${uid}-r`} cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor={c} stopOpacity=".5" />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* мягкая тень под формой — без жёсткой подложки */}
      <ellipse cx="100" cy="232" rx="76" ry="12" fill="#000" opacity=".38" />

      <g clipPath={`url(#${uid}-c)`}>
        <rect width="200" height="240" fill={`url(#${uid}-g)`} />
        <ellipse cx="100" cy="120" rx="120" ry="130" fill={`url(#${uid}-r)`} />
        {Motif ? Motif({ a, b, c, k, uid }) : null}
        <rect width="200" height="240" fill={`url(#${uid}-h)`} />
      </g>

      {/* вместо рамки — тонкий блик по краю формы */}
      <path d={d} fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="1.4" />
    </svg>
  );
}
