"use client";

import { content, type Tea } from "@/lib/types";
import type { TeaProgress } from "@/lib/progress";

const { ui, tags } = content;
const label = (id: string) => tags.find((t) => t.id === id)?.label ?? id;

function TeaPicture({ tea }: { tea: Tea }) {
  const [a, b, c, k] = tea.design.palette;
  if (tea.design.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={tea.design.image} alt={tea.name} className="w-full h-full object-cover" />;
  }
  return (
    <svg viewBox="0 0 320 180" className="w-full h-full" role="img" aria-label={tea.name} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`pic-${tea.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#pic-${tea.id})`} />
      <circle cx="260" cy="40" r="60" fill={c} opacity=".12" />
      <circle cx="40" cy="150" r="80" fill={k} opacity=".2" />
      <text x="160" y="100" textAnchor="middle" fontSize="70" fill={c} opacity=".2" fontFamily="'Noto Serif SC', serif">{tea.hanzi}</text>
      <path d="M95 112 h130 q-4 46 -65 46 q-61 0 -65 -46z" fill="#f4ede0" stroke={k} strokeOpacity=".4" />
      <ellipse cx="160" cy="112" rx="65" ry="9" fill={c} opacity=".85" />
      <ellipse cx="160" cy="112" rx="65" ry="9" fill="none" stroke="#fff" strokeOpacity=".7" />
      <path d="M140 92 c-8 -14 8 -20 0 -34 M162 94 c-8 -14 8 -20 0 -34 M184 92 c-8 -14 8 -20 0 -34" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" fill="none" />
      <text x="160" y="172" textAnchor="middle" fontSize="9" fill="#fff" opacity=".5" letterSpacing="3">ИЗОБРАЖЕНИЕ ЧАЯ</text>
    </svg>
  );
}

export default function InfoSheet({ tea, progress }: { tea: Tea; progress?: TeaProgress }) {
  const picks = progress?.picks ?? [];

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
        <div className="mt-1 grid gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.25em] opacity-60 mb-1.5">{ui.realTagsLabel}</div>
            <div className="flex flex-wrap gap-1.5">
              {tea.tags.map((t) => (
                <span key={t} className="tag-chip">{label(t)}</span>
              ))}
            </div>
          </div>
          {picks.length > 0 && (
            <div>
              <div className="text-[11px] uppercase tracking-[0.25em] opacity-60 mb-1.5">{ui.yourTagsLabel}</div>
              <div className="flex flex-wrap gap-1.5">
                {picks.map((t) => (
                  <span key={t} className="tag-chip tag-chip-on">{label(t)}</span>
                ))}
              </div>
            </div>
          )}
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

      <section>
        <h3 className="font-display text-xl mb-1">{ui.fullDescriptionLabel}</h3>
        <p className="leading-relaxed text-[15px]">{tea.fullDescription}</p>
      </section>

      {tea.shopUrl && (
        <a href={tea.shopUrl} target="_blank" rel="noopener noreferrer" className="btn-seal self-center">
          {ui.shopLabel} →
        </a>
      )}
    </div>
  );
}
