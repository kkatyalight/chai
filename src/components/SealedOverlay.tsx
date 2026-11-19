"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { content, type Tea } from "@/lib/types";
import { formatLong, formatWeekday, plural, useCountdown } from "@/lib/schedule";
import CellArt from "./CellArt";

const { ui } = content;

type Props = { tea: Tea; at: number | null; raw: string; onClose: () => void };

function Unit({ value, label, accent }: { value: number; label: string; accent: string }) {
  return (
    <div className="cd-unit">
      <span className="cd-value" style={{ color: accent }}>
        {String(value).padStart(2, "0")}
      </span>
      <span className="cd-label">{label}</span>
    </div>
  );
}

export default function SealedOverlay({ tea, at, raw, onClose }: Props) {
  const { total, days, hours, minutes, seconds } = useCountdown(at);
  const [, , accent] = tea.design.palette;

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

  const dateText = at !== null ? formatLong(at) : raw || "—";
  const weekday = at !== null ? formatWeekday(at) : "";

  return (
    <motion.div
      className="sealed"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      role="dialog"
      aria-modal="true"
      aria-label={ui.sealedTitle}
    >
      <div className="sealed-bg" onClick={onClose} />

      <div className="sealed-inner">
        <div className="sealed-art">
          <span className="sealed-frost" aria-hidden />
          <CellArt tea={tea} state="sealed" />
        </div>

        <p className="sealed-kicker">{ui.timerZone}</p>
        <h2 className="sealed-title">{ui.sealedTitle}</h2>
        <p className="sealed-text">
          {ui.sealedText.replace("{date}", dateText)}
          {weekday ? <span className="sealed-weekday"> · {weekday}</span> : null}
        </p>

        {at !== null && total > 0 ? (
          <>
            <div className="cd-caption">{ui.sealedCountdown}</div>
            <div className="cd-row">
              {days > 0 && <Unit value={days} label={plural(days, ui.unitDay, "дня", ui.unitDays)} accent={accent} />}
              <Unit value={hours} label={plural(hours, "час", "часа", ui.unitHours)} accent={accent} />
              <Unit value={minutes} label={plural(minutes, "минута", "минуты", ui.unitMinutes)} accent={accent} />
              {(days === 0 || total < 3_600_000) && (
                <Unit value={seconds} label={plural(seconds, "секунда", "секунды", ui.unitSeconds)} accent={accent} />
              )}
            </div>
            <div className="cd-bar">
              <span className="cd-bar-fill" style={{ background: accent }} />
            </div>
          </>
        ) : at === null ? (
          <p className="sealed-note">
            Дата открытия не задана или записана не в формате <code>{content.schedule.dateFormat}</code>.
          </p>
        ) : null}

        <button type="button" className="btn-ghost sealed-close" onClick={onClose}>
          ← {ui.sealedClose}
        </button>
      </div>

      <button type="button" onClick={onClose} aria-label={ui.closeLabel} className="close-btn">
        ✕
      </button>
    </motion.div>
  );
}
