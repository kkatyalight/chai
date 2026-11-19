"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { content, type Tea } from "@/lib/types";
import { STAGES, stageOf, updateTea, type TeaProgress } from "@/lib/progress";
import CellArt from "./CellArt";
import LockView from "./Locks";
import BrewSheet from "./BrewSheet";
import RatingSheet from "./RatingSheet";
import InfoSheet from "./InfoSheet";

const { ui } = content;

type Props = { tea: Tea; progress?: TeaProgress; onClose: () => void };

/** Ленточки-закладки: свой цвет у каждого этапа. */
const RIBBONS = ["#8e2b22", "#2f5d36", "#b8862b", "#4a3a6b"];

export default function TeaModal({ tea, progress, onClose }: Props) {
  const reached = stageOf(progress);
  const [view, setView] = useState<number>(reached);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const solve = () => {
    updateTea(tea.id, { solved: true });
    setView(1);
  };

  const taste = () => {
    updateTea(tea.id, { tasted: true });
    setView(2);
  };

  const submit = (rating: number, picks: string[]) => {
    const hits = picks.filter((p) => tea.tags.includes(p)).length;
    updateTea(tea.id, {
      rating,
      picks,
      done: true,
      hit: Math.round((hits / tea.tags.length) * 100),
    });
    setView(3);
  };

  const state = reached >= 3 ? "done" : reached >= 1 ? "open" : "locked";
  const [, , accent] = tea.design.palette;

  return (
    <motion.div
      className="fixed inset-0 z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="absolute inset-0 bg-[#030a07]/80 backdrop-blur-[3px]" onClick={onClose} />

      <button type="button" onClick={onClose} aria-label={ui.closeLabel} className="close-btn">
        ✕
      </button>

      <div className="relative h-full w-full flex flex-col md:flex-row items-center justify-center gap-3 md:gap-10 px-3 py-3 md:px-10 md:py-8 pointer-events-none">
        {/* СЛЕВА: закладки + страница */}
        <div className="order-2 md:order-1 w-full md:w-[min(560px,46vw)] flex flex-col min-h-0 pointer-events-auto">
          <div className="bookmarks" role="tablist" aria-label={ui.stageTitles.join(" · ")}>
            {Array.from({ length: STAGES }).map((_, i) => {
              const enabled = i <= reached;
              return (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={view === i}
                  aria-controls="panel-body"
                  disabled={!enabled}
                  onClick={() => setView(i)}
                  title={ui.stageTitles[i]}
                  className={`bookmark ${view === i ? "bookmark-on" : ""} ${enabled ? "" : "bookmark-off"}`}
                  style={{ ["--bm" as string]: RIBBONS[i], ["--accent" as string]: accent }}
                >
                  {ui.stageNames[i]}
                </button>
              );
            })}
          </div>

          <motion.aside
            initial={{ opacity: 0, x: -70, rotate: -1.5 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ type: "spring", stiffness: 140, damping: 20, delay: 0.1 }}
            className={`panel panel-s${view} w-full max-h-[62vh] md:max-h-[86vh] flex flex-col`}
          >
            <div className="panel-head">
              <h2 className="panel-title">{ui.stageTitles[view]}</h2>
            </div>

            <div className="panel-body" id="panel-body" role="tabpanel">
              <AnimatePresence mode="wait">
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="stage-caption">{ui.stageSubtitles[view]}</p>
                  {view === 0 && <LockView tea={tea} solved={!!progress?.solved} onSolved={solve} />}
                  {view === 1 && <BrewSheet tea={tea} tasted={!!progress?.tasted} onTasted={taste} />}
                  {view === 2 && <RatingSheet tea={tea} progress={progress} onSubmit={submit} />}
                  {view === 3 && <InfoSheet tea={tea} progress={progress} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.aside>
        </div>

        {/* СПРАВА: сам чай */}
        <div className="order-1 md:order-2 flex-1 md:flex-none md:w-[min(46vw,560px)] flex items-center justify-center md:pl-6 min-h-0 pointer-events-none">
          <motion.div layoutId={`art-${tea.id}`} transition={{ type: "spring", stiffness: 170, damping: 24 }} className="art-zoom">
            <CellArt tea={tea} state={state} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
