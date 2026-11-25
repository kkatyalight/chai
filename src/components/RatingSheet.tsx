"use client";

import { useState } from "react";
import { content, fmt, type Tea } from "@/lib/types";
import type { TeaProgress } from "@/lib/progress";

const { ui, tags, tagGroups, meta } = content;

type Props = {
  tea: Tea;
  progress?: TeaProgress;
  onSubmit: (rating: number, picks: string[]) => void;
};

export default function RatingSheet({ tea, progress, onSubmit }: Props) {
  const locked = !!progress?.done;
  const [rating, setRating] = useState<number | null>(progress?.rating ?? null);
  const [picks, setPicks] = useState<string[]>(progress?.picks ?? []);
  const limit = meta.tagLimit;

  const toggle = (id: string) => {
    if (locked) return;
    setPicks((cur) => {
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      if (cur.length >= limit) return cur;
      return [...cur, id];
    });
  };

  const ready = rating !== null && picks.length === limit && !locked;

  return (
    <div className="flex flex-col gap-6">
     <section>
  <div className="flex items-baseline justify-between">
    <h3 className="font-display text-xl">{ui.tempInfo}</h3>
    <span className="text-xs uppercase tracking-widest opacity-60">{ui.tempHint}</span>
  </div>

  <div className="mt-3 flex flex-wrap gap-1.5">
    {[
      {label: "Температура",  value: tea.brewing.temperature },
      { label: "Пропорция",    value: tea.brewing.ratio },
      {label: "Посуда",        value: tea.brewing.vessel },
      {label: "Время",         value: tea.brewing.steepTime },
      { label: "Проливы",       value: tea.brewing.steeps },
      ...(tea.brewing.rinse
        ? [{ label: "Промывка", value: "Первую заливку слить" }]
        : []),
      ...(tea.brewing.notes
        ? [{  label: "Заметка",  value: tea.brewing.notes }]
        : []),
    ].map((row) => (
      <div
        key={row.label}
        className="flex w-full items-start gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm"
      >
        <div>
          <span className="font-medium opacity-70">{row.label}: </span>
          <span>{row.value}</span>
        </div>
      </div>
    ))}
  </div>
</section>
      <section>
        <div className="flex items-baseline justify-between">
          <h3 className="font-display text-xl">{ui.ratingLabel}</h3>
          <span className="text-xs uppercase tracking-widest opacity-60">{ui.ratingHint}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {Array.from({ length: 11 }).map((_, i) => (
            <button
              key={i}
              type="button"
              disabled={locked}
              onClick={() => setRating(i)}
              className={`rate-btn ${rating !== null && i <= rating ? "rate-btn-on" : ""} ${rating === i ? "rate-btn-current" : ""}`}
              aria-pressed={rating === i}
            >
              {i}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-xl">{ui.tagsLabel}</h3>
          <span className={`text-xs uppercase tracking-widest ${picks.length === limit ? "text-emerald-700 font-semibold" : "opacity-60"}`}>
            {fmt(ui.tagsCounter, { n: picks.length, limit })}
          </span>
        </div>
        <p className="text-sm opacity-70 mt-1">{fmt(ui.tagsHint, { limit })}</p>
        <div className="mt-4 flex flex-col gap-4">
          {tagGroups.map((g) => (
            <div key={g.id}>
              <div className="text-[11px] uppercase tracking-[0.25em] opacity-55 mb-1.5">{g.label}</div>
              <div className="flex flex-wrap gap-1.5">
                {tags
                  .filter((t) => t.group === g.id)
                  .map((t) => {
                    const on = picks.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={locked || (!on && picks.length >= limit)}
                        onClick={() => toggle(t.id)}
                        className={`tag-chip ${on ? "tag-chip-on" : ""}`}
                        aria-pressed={on}
                      >
                        {t.label}
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {!locked && (
        <button
          type="button"
          disabled={!ready}
          onClick={() => rating !== null && onSubmit(rating, picks)}
          className="btn-seal self-center"
        >
          {ui.submitRating}
        </button>
      )}
    </div>
  );
}
