"use client";

import { motion } from "framer-motion";
import { content, type Tea } from "@/lib/types";

const { ui } = content;

function Cup() {
  return (
    <svg viewBox="0 0 120 90" width="120" height="90" aria-hidden className="brew-cup">
      <path d="M18 26 H86 V52 C86 70 70 82 52 82 C34 82 18 70 18 52 Z" fill="#f7f2e2" stroke="#2f4a2c" strokeOpacity=".5" strokeWidth="2" />
      <ellipse cx="52" cy="27" rx="34" ry="7" fill="#c9a24a" opacity=".85" />
      <ellipse cx="52" cy="27" rx="34" ry="7" fill="none" stroke="#fff" strokeOpacity=".6" />
      <path d="M86 34 h10 a12 12 0 0 1 0 24 h-10" fill="none" stroke="#2f4a2c" strokeOpacity=".5" strokeWidth="2.5" />
      {[38, 52, 66].map((x, i) => (
        <path key={x} d={`M${x} 16 c-6 -9 6 -13 0 -22`} stroke="#fff" strokeOpacity={0.55 - i * 0.1} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      ))}
    </svg>
  );
}

type Props = { tea: Tea; tasted: boolean; onTasted: () => void };

export default function BrewSheet({ tea, tasted, onTasted }: Props) {
  const b = tea.brewing;
  const rows: [string, string | undefined][] = [
    [ui.brewVessel, b.vessel],
    [ui.brewTemp, b.temp],
    [ui.brewRatio, b.ratio],
    [ui.brewRinses, b.rinses],
    [ui.brewTime, b.time],
    [ui.brewPours, b.pours],
  ];

  return (
    <div className="flex flex-col gap-6">
      <motion.div
        className="reveal text-center"
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 130, damping: 18 }}
      >
        <div className="font-hanzi text-[44px] leading-none opacity-85">{tea.hanzi}</div>
        <h2 className="font-display text-[30px] mt-2 leading-tight">{tea.name}</h2>
        <div className="text-sm opacity-60 mt-1 italic">{tea.pinyin}</div>
        <div className="mt-3 text-sm opacity-80">{tea.type}</div>
        <div className="text-[13px] opacity-55 mt-0.5">{tea.origin}</div>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {tea.vibe.map((v) => (
            <span key={v} className="vibe-chip">
              {v}
            </span>
          ))}
        </div>
      </motion.div>

      <section className="brew-card">
        <header className="brew-head">
          <Cup />
          <h3 className="font-display text-2xl">{ui.brewLabel}</h3>
        </header>

        <dl className="brew-grid">
          {rows
            .filter(([, value]) => !!value)
            .map(([label, value]) => (
              <div key={label} className="brew-row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>

        {b.alternative && (
          <p className="brew-alt">
            <span className="brew-alt-label">{ui.brewAlt}.</span> {b.alternative}
          </p>
        )}
        {ui.brewNote && <p className="brew-note">{ui.brewNote}</p>}
      </section>

      <div className="flex flex-col items-center gap-2">
        {!tasted ? (
          <button type="button" className="btn-seal" onClick={onTasted}>
            {ui.tastedButton} →
          </button>
        ) : (
          <span className="tasted-chip">✓ {ui.tastedLabel}</span>
        )}
      </div>
    </div>
  );
}
