"use client";

import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { content } from "@/lib/types";
import { resetProgress, stageOf, useProgress } from "@/lib/progress";
import { formatShort, useNow, useSchedule, useScheduleBoundaries, useTimerMode } from "@/lib/schedule";
import CellArt from "./CellArt";
import Forest from "./Forest";
import TeaModal from "./TeaModal";
import SealedOverlay from "./SealedOverlay";

const { teas, ui, meta } = content;

type CellState = "sealed" | "locked" | "open" | "done";

function StateBadge({ state, title }: { state: CellState; title: string }) {
  return (
    <span className={`cell-badge cell-badge-${state}`} title={title} aria-hidden>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {state === "done" && (
          <>
            <circle cx="12" cy="12" r="9" fill="currentColor" stroke="none" opacity=".18" />
            <path d="M7.5 12.5 l3 3 l6 -7" strokeWidth="2.6" />
          </>
        )}
        {state === "locked" && (
          <>
            <rect x="5" y="11" width="14" height="9.5" rx="2.5" fill="currentColor" stroke="none" />
            <path d="M8.5 11 V8 a3.5 3.5 0 0 1 7 0 V11" />
          </>
        )}
        {state === "open" && (
          <>
            <rect x="5" y="11" width="14" height="9.5" rx="2.5" fill="currentColor" stroke="none" />
            <path d="M8.5 11 V8 a3.5 3.5 0 0 1 6.6 -1.7" />
          </>
        )}
        {state === "sealed" && (
          <>
            <path d="M7 4 H17 L13.4 10.2 V14 L16 19 H8 L10.6 14 V10.2 Z" fill="currentColor" fillOpacity=".28" />
            <path d="M7 4 H17 L13.4 10.2 V14 L16 19 H8 L10.6 14 V10.2 Z" />
          </>
        )}
      </svg>
    </span>
  );
}

export default function AdventApp() {
  const progress = useProgress();
  const now = useNow();
  const slots = useSchedule();
  const { timerOff, ready, toggle } = useTimerMode();

  useScheduleBoundaries(slots, !timerOff);

  const [selected, setSelected] = useState<string | null>(null);
  const [sealedId, setSealedId] = useState<string | null>(null);
  const close = useCallback(() => setSelected(null), []);
  const closeSealed = useCallback(() => setSealedId(null), []);

  /** Даты не перепроверяются каждую секунду: тикер сам решает, как часто будить компонент. */
  const isOpen = useMemo(
    () => slots.map((s) => timerOff || s.at === null || now >= s.at),
    [slots, timerOff, now],
  );

  const doneCount = teas.filter((t) => stageOf(progress[t.id]) >= 3).length;
  const tea = teas.find((t) => t.id === selected);
  const sealedTea = teas.find((t) => t.id === sealedId);
  const sealedIndex = sealedTea ? teas.indexOf(sealedTea) : -1;

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <Forest />

      <header className="relative z-10 mx-auto max-w-[1020px] px-5 pt-12 pb-2 text-center">
        <h1 className="font-display text-[30px] sm:text-[38px] leading-tight">{meta.title}</h1>
        <p className="mt-1.5 text-[13px] sm:text-sm opacity-60 italic">{meta.subtitle}</p>
      </header>

      <ul className="relative z-10 mx-auto grid max-w-[1020px] grid-cols-2 gap-x-5 gap-y-12 px-5 pb-28 pt-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
        {teas.map((t, i) => {
          const stage = stageOf(progress[t.id]);
          const open = isOpen[i];
          const cellState: CellState = !open ? "sealed" : stage >= 3 ? "done" : stage >= 1 ? "open" : "locked";
          const isOpenNow = selected === t.id;
          const badgeTitle =
            cellState === "sealed"
              ? `${ui.stateSealed} · ${slots[i].raw}`
              : cellState === "done"
                ? ui.stateDone
                : cellState === "open"
                  ? ui.stateRiddled
                  : ui.stateLocked;

          return (
            <li key={t.id} className="cell-slot" style={{ marginTop: (i % 4) % 2 === 1 ? 18 : 0 }}>
              <div className="cell-box">
                {!isOpenNow && (
                  <motion.button
                    type="button"
                    layoutId={`art-${t.id}`}
                    transition={{ type: "spring", stiffness: 170, damping: 24 }}
                    onClick={() => (open ? setSelected(t.id) : setSealedId(t.id))}
                    className="cell-btn"
                    aria-label={open ? `${ui.cellAria} ${i + 1}` : `${ui.stateSealed}, ${formatShort(slots[i].at ?? now)}`}
                    title={open ? undefined : `${ui.stateSealed}: ${slots[i].raw}`}
                  >
                    <span
                      className={`cell-float ${open ? "" : "cell-float-sealed"}`}
                      style={{
                        ["--rot" as string]: `${((i * 7) % 5) - 2}deg`,
                        ["--delay" as string]: `${(i % 5) * -1.1}s`,
                      }}
                    >
                      <CellArt tea={t} state={cellState} />
                    </span>
                  </motion.button>
                )}
                <StateBadge state={cellState} title={badgeTitle} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hud">
        <span>
          {ui.progressLabel}: <b>{doneCount}</b>/{teas.length}
        </span>
        <span className="hud-sep" aria-hidden />
        {ready && (
          <button
            type="button"
            className={`hud-timer ${timerOff ? "hud-timer-off" : ""}`}
            onClick={toggle}
            title={timerOff ? ui.timerHint : ui.timerOn}
            aria-pressed={timerOff}
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9 v4 l2.6 2 M9 2 H15" />
            </svg>
            {timerOff ? ui.timerOff : ui.timerOn}
          </button>
        )}
        <span className="hud-sep" aria-hidden />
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

      <AnimatePresence>{tea && <TeaModal key={tea.id} tea={tea} progress={progress[tea.id]} onClose={close} />}</AnimatePresence>

      <AnimatePresence>
        {sealedTea && sealedIndex >= 0 && (
          <SealedOverlay key={`sealed-${sealedTea.id}`} tea={sealedTea} at={slots[sealedIndex].at} raw={slots[sealedIndex].raw} onClose={closeSealed} />
        )}
      </AnimatePresence>
    </main>
  );
}
