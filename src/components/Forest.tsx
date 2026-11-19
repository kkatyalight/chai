"use client";

import { useMemo } from "react";

function rnd(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function pine(x: number, base: number, h: number, w: number) {
  const tiers = 5;
  let d = `M${x} ${base - h} `;
  for (let i = 1; i <= tiers; i++) {
    const y = base - h + (h * i) / tiers;
    const half = (w * i) / tiers;
    d += `L${(x + half).toFixed(1)} ${y.toFixed(1)} L${(x + half * 0.45).toFixed(1)} ${(y - 6).toFixed(1)} `;
  }
  d += `L${x + 6} ${base} L${x - 6} ${base} `;
  for (let i = tiers; i >= 1; i--) {
    const y = base - h + (h * i) / tiers;
    const half = (w * i) / tiers;
    d += `L${(x - half * 0.45).toFixed(1)} ${(y - 6).toFixed(1)} L${(x - half).toFixed(1)} ${y.toFixed(1)} `;
  }
  return d + "Z";
}

export default function Forest() {
  const layers = useMemo(
    () =>
      [
        { n: 16, base: 620, h: [260, 360], w: [60, 90], fill: "#12372b", op: 0.55 },
        { n: 13, base: 640, h: [320, 460], w: [70, 110], fill: "#0c261d", op: 0.8 },
        { n: 9, base: 680, h: [420, 560], w: [90, 140], fill: "#071710", op: 1 },
      ].map((l, li) => ({
        ...l,
        d: Array.from({ length: l.n })
          .map((_, i) => {
            const x = (i + 0.5) * (1000 / l.n) + (rnd(i + li * 40) - 0.5) * 50;
            const h = l.h[0] + rnd(i * 3 + li) * (l.h[1] - l.h[0]);
            const w = l.w[0] + rnd(i * 5 + li) * (l.w[1] - l.w[0]);
            return pine(Number(x.toFixed(1)), l.base, h, w);
          })
          .join(" "),
      })),
    [],
  );

  const flies = useMemo(
    () =>
      Array.from({ length: 34 }).map((_, i) => ({
        left: (rnd(i + 1) * 100).toFixed(2),
        top: (30 + rnd(i + 50) * 68).toFixed(2),
        delay: (rnd(i + 90) * 8).toFixed(2),
        dur: (7 + rnd(i + 130) * 9).toFixed(2),
        size: (2 + rnd(i + 170) * 3).toFixed(1),
      })),
    [],
  );

  return (
    <div className="forest" aria-hidden>
      <div className="forest-sky" />
      <div className="forest-rays" />
      <svg className="forest-trees" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice">
        {layers.map((l, i) => (
          <path key={i} d={l.d} fill={l.fill} opacity={l.op} />
        ))}
      </svg>
      <div className="mist mist-1" />
      <div className="mist mist-2" />
      {flies.map((f, i) => (
        <span
          key={i}
          className="firefly"
          style={{ left: `${f.left}%`, top: `${f.top}%`, width: `${f.size}px`, height: `${f.size}px`, animationDelay: `${f.delay}s`, animationDuration: `${f.dur}s` }}
        />
      ))}
      <div className="forest-vignette" />
    </div>
  );
}
