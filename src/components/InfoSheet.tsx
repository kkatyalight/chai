"use client";

import { content, type Tea } from "@/lib/types";
import type { TeaProgress } from "@/lib/progress";
import CellArt from "./CellArt";

const { ui, tags } = content;
const label = (id: string) => tags.find((t) => t.id === id)?.label ?? id;

function TeaPicture({ tea }: { tea: Tea }) {
  const [a, b] = tea.design.palette;
  const src = tea.photo || tea.image;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={tea.name} className="w-full h-full object-cover" />;
  }
  return (
    <div className="picture-stage" style={{ background: `linear-gradient(140deg, ${a}, ${b})` }}>
      <div className="picture-art">
        <CellArt tea={tea} state="done" />
      </div>
      <div className="picture-hanzi font-hanzi" aria-hidden>
        {tea.hanzi}
      </div>
    </div>
  );
}

function HitRing({ pct }: { pct: number }) {
  const r = 38;
  const circ = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 100 100" width="104" height="104" aria-label={`${pct}%`}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="9" />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="#3f7d4a"
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - pct / 100)}
        transform="rotate(-90 50 50)"
        style={{ transition: "stroke-dashoffset 1.2s ease .3s" }}
      />
      <text x="50" y="58" textAnchor="middle" fontSize="24" fontWeight="700" fill="currentColor" className="font-display">
        {pct}%
      </text>
    </svg>
  );
}

export default function InfoSheet({ tea, progress }: { tea: Tea; progress?: TeaProgress }) {
  const picks = progress?.picks ?? [];
  const hits = picks.filter((p) => tea.tags.includes(p)).length;
  const pct = progress?.hit ?? Math.round((hits / tea.tags.length) * 100);
  const tier = [...content.ui.resultTiers].reverse().find((t) => pct >= t.min);

  return (
    <div className="flex flex-col gap-5">
      <div className="text-center">
        <div className="font-hanzi text-4xl leading-none opacity-80">{tea.hanzi}</div>
        <h2 className="font-display text-3xl mt-2 leading-tight">{tea.name}</h2>
        <div className="text-sm opacity-65 mt-1 italic">{tea.pinyin}</div>
      </div>

      <div className="info-picture">
        <TeaPicture tea={tea} />
      </div>

      <section className="result-card">
        <div className="flex items-center gap-4">
          <HitRing pct={pct} />
          <div>
            <div className="text-[11px] uppercase tracking-[0.25em] opacity-60">{ui.hitLabel}</div>
            <div className="font-display text-lg">
              {ui.hitDetail.replace("{n}", String(hits)).replace("{total}", String(tea.tags.length))}
            </div>
            {tier && <p className="text-sm opacity-75 mt-1 leading-snug">{tier.text}</p>}
          </div>
        </div>

        <div className="mt-4 grid gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.25em] opacity-60 mb-1.5">{ui.realTagsLabel}</div>
            <div className="flex flex-wrap gap-1.5">
              {tea.tags.map((t) => (
                <span key={t} className={`tag-chip ${picks.includes(t) ? "tag-hit" : "tag-real"}`}>
                  {picks.includes(t) ? "✓ " : ""}
                  {label(t)}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.25em] opacity-60 mb-1.5">{ui.yourTagsLabel}</div>
            <div className="flex flex-wrap gap-1.5">
              {picks.map((t) => (
                <span key={t} className={`tag-chip ${tea.tags.includes(t) ? "tag-hit" : "tag-miss"}`}>
                  {label(t)}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="uppercase tracking-[0.25em] text-[11px] opacity-60">{ui.yourRatingLabel}</span>
            <span className="font-display text-xl">{progress?.rating ?? "—"}</span>
            <span className="opacity-50">/ 10</span>
          </div>
        </div>
      </section>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="opacity-55 uppercase tracking-widest text-[11px] pt-0.5">{ui.typeLabel}</dt>
        <dd>{tea.type}</dd>
        <dt className="opacity-55 uppercase tracking-widest text-[11px] pt-0.5">{ui.originLabel}</dt>
        <dd>{tea.origin}</dd>
      </dl>

      <section>
        <h3 className="font-display text-xl mb-1">{ui.descriptionLabel}</h3>
        <p className="leading-relaxed text-[15px]">{tea.description}</p>
      </section>

      <section className="legend-block">
        <h3 className="font-display text-xl mb-1">{ui.legendLabel}</h3>
        <p className="leading-relaxed text-[15px] italic">{tea.legend}</p>
      </section>

      {tea.shopUrl ? (
        <a href={tea.shopUrl} target="_blank" rel="noopener noreferrer" className="btn-seal self-center">
          {ui.shopLabel} →
        </a>
      ) : (
        <p className="text-[13px] opacity-45 self-center italic">{ui.shopMissing}</p>
      )}

      {tea.draftNote && (
        <p className="draft-note" title={ui.draftLabel}>
          <span className="draft-badge">{ui.draftLabel}</span> {tea.draftNote}
        </p>
      )}
    </div>
  );
}
