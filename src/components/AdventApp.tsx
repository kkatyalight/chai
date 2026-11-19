"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { content } from "@/lib/types";
import { resetProgress, stageOf, useProgress } from "@/lib/progress";
import CellArt from "./CellArt";
import Forest from "./Forest";
import TeaModal from "./TeaModal";

const { teas, ui, meta } = content;

function LockBadge({ stage }: { stage: 0 | 1 | 2 }) {
  if (stage === 2) return null;
  return (
    <span className="cell-badge" title={stage === 0 ? ui.lockedBadge : ""}>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor" stroke="none" />
        <path d={stage === 0 ? "M8 11 V8 a4 4 0 0 1 8 0 V11" : "M8 11 V8 a4 4 0 0 1 8 0"} />
      </svg>
    </span>
  );
}

export default function AdventApp() {
  const progress = useProgress();
  const [selected, setSelected] = useState<string | null>(null);
  const close = useCallback(() => setSelected(null), []);
  const tea = teas.find((t) => t.id === selected);
  const doneCount = teas.filter((t) => stageOf(progress[t.id]) === 2).length;

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <Forest />

      <ul className="relative z-10 mx-auto grid max-w-[1020px] grid-cols-2 gap-x-5 gap-y-14 px-5 pb-24 pt-14 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
        {teas.map((t, i) => {
          const stage = stageOf(progress[t.id]);
          const isOpen = selected === t.id;
          return (
            <li key={t.id} className="cell-slot" style={{ marginTop: (i % 4) % 2 === 1 ? 26 : 0 }}>
              <span className="twine" aria-hidden />
              <div className="cell-box">
                {!isOpen && (
                  <motion.button
                    type="button"
                    layoutId={`art-${t.id}`}
                    transition={{ type: "spring", stiffness: 170, damping: 24 }}
                    onClick={() => setSelected(t.id)}
                    className="cell-btn"
                    aria-label={`№ ${t.number}`}
                  >
                    <span className="cell-sway" style={{ ["--rot" as string]: `${((i * 7) % 5) - 2}deg`, ["--delay" as string]: `${(i % 5) * -0.8}s` }}>
                      <CellArt tea={t} state={stage === 2 ? "done" : stage === 1 ? "open" : "locked"} />
                    </span>
                  </motion.button>
                )}
                <span className="cell-num">{t.number}</span>
                <LockBadge stage={stage} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hud">
        <span>
          {ui.progressLabel}: <b>{doneCount}</b>/{teas.length}
        </span>
        <button
          type="button"
          className="hud-reset"
          title={ui.resetLabel}
          aria-label={ui.resetLabel}
          onClick={() => {
            if (window.confirm(ui.resetConfirm)) resetProgress();
          }}
        >
          ↺
        </button>
      </div>

      <AnimatePresence>
        {tea && <TeaModal key={tea.id} tea={tea} progress={progress[tea.id]} onClose={close} />}
      </AnimatePresence>
      <h1 className="sr-only">{meta.title}</h1>
    </main>
  );
}
