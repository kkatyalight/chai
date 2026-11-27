"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  content,
  type LockConfig,
  type LockDials,
  type LockFields,
  type LockGrid,
  type LockKeypad,
  type LockLetters,
  type LockMorse,
  type LockPattern,
  type LockSafe,
  type LockSequence,
  type LockSliders,
  type LockText,
  type Tea,
} from "@/lib/types";

const ui = content.ui;

const norm = (s: string) => s.trim().toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ");
const same = (a: unknown[], b: unknown[]) => a.length === b.length && a.every((x, i) => x === b[i]);

type Ctl = { attempt: (ok: boolean) => void; disabled: boolean };
type Inner<T extends LockConfig = LockConfig> = { lock: T; ctl: Ctl };

/* ───────────────────────── Padlock ───────────────────────── */

function Padlock({ open, wrong }: { open: boolean; wrong: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 80 100" width="68" height="84" className={wrong ? "shake" : ""} aria-hidden>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e3a1" />
          <stop offset="0.5" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#7a5a1c" />
        </linearGradient>
      </defs>
      <path
        d={open ? "M22 46 V30 a18 18 0 0 1 36 0 V20" : "M20 46 V32 a20 20 0 0 1 40 0 V46"}
        stroke="#d8c58a"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
        style={{ transition: "all .5s ease" }}
      />
      <rect x="10" y="44" width="60" height="48" rx="12" fill={`url(#${id}b)`} stroke="#3a2a0c" strokeWidth="2" />
      <circle cx="40" cy="65" r="6.5" fill="#2a1d08" />
      <path d="M37 68 L35 80 H45 L43 68Z" fill="#2a1d08" />
      <path d="M18 52 q4 -4 10 -4" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/* ───────────────────────── Wheels (dials / letters) ───────────────────────── */

function Wheel({ label, onUp, onDown, disabled }: { label: string; onUp: () => void; onDown: () => void; disabled: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <button type="button" disabled={disabled} onClick={onUp} className="wheel-arrow" aria-label="вверх">▲</button>
      <div className="wheel-face">{label}</div>
      <button type="button" disabled={disabled} onClick={onDown} className="wheel-arrow" aria-label="вниз">▼</button>
    </div>
  );
}

function Dials({ lock, ctl }: Inner<LockDials>) {
  const n = lock.count ?? 4;
  const [v, setV] = useState<number[]>(Array(n).fill(0));
  const bump = (i: number, d: number) => setV((cur) => cur.map((x, j) => (j === i ? (x + d + 10) % 10 : x)));
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex gap-3">
        {v.map((x, i) => (
          <Wheel key={i} label={String(x)} disabled={ctl.disabled} onUp={() => bump(i, 1)} onDown={() => bump(i, -1)} />
        ))}
      </div>
      <button type="button" className="btn-brass" disabled={ctl.disabled} onClick={() => ctl.attempt(v.join("") === String(lock.answer))}>
        {ui.checkButton}
      </button>
    </div>
  );
}

function Letters({ lock, ctl }: Inner<LockLetters>) {
  const n = lock.count ?? 5;
  const abc = lock.alphabet ?? "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ";
  const [v, setV] = useState<number[]>(Array(n).fill(0));
  const bump = (i: number, d: number) => setV((cur) => cur.map((x, j) => (j === i ? (x + d + abc.length) % abc.length : x)));
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex gap-2.5">
        {v.map((x, i) => (
          <Wheel key={i} label={abc[x]} disabled={ctl.disabled} onUp={() => bump(i, 1)} onDown={() => bump(i, -1)} />
        ))}
      </div>
      <button type="button" className="btn-brass" disabled={ctl.disabled} onClick={() => ctl.attempt(v.map((x) => abc[x]).join("") === String(lock.answer))}>
        {ui.checkButton}
      </button>
    </div>
  );
}

/* ───────────────────────── Sequence ───────────────────────── */

function Sequence({ lock, ctl }: Inner<LockSequence>) {
  const pool = lock.pool ?? [];
  const len = lock.length ?? 4;
  const [picked, setPicked] = useState<string[]>([]);
  const answer = (lock.answer as string[]) ?? [];
  const variant = lock.variant ?? "glyph";
  const byId = (id: string) => pool.find((p) => p.id === id);

  const pick = (id: string) => {
    if (ctl.disabled || picked.length >= len) return;
    if (!lock.repeat && picked.includes(id)) return;
    const next = [...picked, id];
    setPicked(next);
    if (next.length === len) {
      const ok = same(next, answer);
      ctl.attempt(ok);
      if (!ok) window.setTimeout(() => setPicked([]), 700);
    }
  };

  const renderItem = (id: string, small = false) => {
    const it = byId(id);
    if (!it) return null;
    if (variant === "color") return <span className={`swatch ${small ? "swatch-sm" : ""}`} style={{ background: it.color }} />;
    return <span className={`glyph glyph-${variant} ${small ? "glyph-sm" : ""}`}>{it.glyph}</span>;
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex gap-2 min-h-[54px] items-center">
        {Array.from({ length: len }).map((_, i) => (
          <div key={i} className="seq-slot">{picked[i] ? renderItem(picked[i], true) : null}</div>
        ))}
      </div>
      <div className={`flex flex-wrap justify-center gap-3 ${variant === "arrows" ? "max-w-[240px]" : "max-w-[340px]"}`}>
        {pool.map((p) => {
          const used = !lock.repeat && picked.includes(p.id);
          return (
            <button key={p.id} type="button" title={p.label} disabled={ctl.disabled || used} onClick={() => pick(p.id)} className={`seq-btn seq-${variant}`}>
              {renderItem(p.id)}
            </button>
          );
        })}
      </div>
      <button type="button" className="btn-ghost" disabled={ctl.disabled} onClick={() => setPicked([])}>{ui.clearButton}</button>
    </div>
  );
}

/* ───────────────────────── Morse ───────────────────────── */

const MORSE: Record<string, string> = {
  ".-": "A", "-...": "B", "-.-.": "C", "-..": "D", ".": "E", "..-.": "F", "--.": "G", "....": "H", "..": "I",
  ".---": "J", "-.-": "K", ".-..": "L", "--": "M", "-.": "N", "---": "O", ".--.": "P", "--.-": "Q", ".-.": "R",
  "...": "S", "-": "T", "..-": "U", "...-": "V", ".--": "W", "-..-": "X", "-.--": "Y", "--..": "Z",
};

function Morse({ lock, ctl }: Inner<LockMorse>) {
  const [cur, setCur] = useState("");
  const [letters, setLetters] = useState("");
  const commit = () => {
    if (!cur) return letters;
    const next = letters + (MORSE[cur] ?? "?");
    setLetters(next);
    setCur("");
    return next;
  };
  const back = () => {
    if (cur) setCur(cur.slice(0, -1));
    else setLetters(letters.slice(0, -1));
  };
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="morse-screen">
        <span className="tracking-[0.4em]">{letters || "\u00a0"}</span>
        <span className="morse-cur">{cur.split("").map((c) => (c === "." ? ui.morseDot : ui.morseDash)).join(" ")}</span>
      </div>
      <div className="flex gap-3">
        <button type="button" disabled={ctl.disabled || cur.length >= 4} className="morse-key" onClick={() => setCur(cur + ".")}>{ui.morseDot}</button>
        <button type="button" disabled={ctl.disabled || cur.length >= 4} className="morse-key" onClick={() => setCur(cur + "-")}>{ui.morseDash}</button>
        <button type="button" disabled={ctl.disabled} className="morse-key morse-key-wide" onClick={commit}>{ui.morseGap}</button>
        <button type="button" disabled={ctl.disabled} className="morse-key" onClick={back}>{ui.backspaceButton}</button>
      </div>
      <button
        type="button"
        className="btn-brass"
        disabled={ctl.disabled}
        onClick={() => {
          const final = commit();
          const ok = final === String(lock.answer).toUpperCase();
          ctl.attempt(ok);
          if (!ok) window.setTimeout(() => { setLetters(""); setCur(""); }, 700);
        }}
      >
        {ui.checkButton}
      </button>
    </div>
  );
}

/* ───────────────────────── Grid ───────────────────────── */

function Grid({ lock, ctl }: Inner<LockGrid>) {
  const size = lock.size ?? 3;
  const [on, setOn] = useState<number[]>([]);
  const toggle = (i: number) => setOn((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]));
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${size}, 56px)` }}>
        {Array.from({ length: size * size }).map((_, i) => (
          <button key={i} type="button" disabled={ctl.disabled} onClick={() => toggle(i)} className={`grid-cell ${on.includes(i) ? "grid-cell-on" : ""}`} aria-pressed={on.includes(i)} />
        ))}
      </div>
      <button
        type="button"
        className="btn-brass"
        disabled={ctl.disabled}
        onClick={() => ctl.attempt(same([...on].sort((a, b) => a - b), [...((lock.answer as number[]) ?? [])].sort((a, b) => a - b)))}
      >
        {ui.checkButton}
      </button>
    </div>
  );
}

/* ───────────────────────── Text / cipher ───────────────────────── */

function TextLock({ lock, ctl }: Inner<LockText>) {
  const [v, setV] = useState("");
  const answers = ((lock.answer as string[]) ?? []).map(norm);
  const submit = () => ctl.attempt(answers.includes(norm(v)));
  return (
    <form
      className="flex flex-col items-center gap-4 w-full"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      {lock.display && (
        <div className="flex gap-1.5 flex-wrap justify-center">
          {lock.display.split("").map((ch, i) => (
            <span key={i} className="cipher-tile">{ch}</span>
          ))}
        </div>
      )}
      <input
        className="field-input text-center text-xl tracking-widest uppercase"
        value={v}
        disabled={ctl.disabled}
        maxLength={(lock.length ?? 20) + 4}
        placeholder={lock.placeholder ?? ""}
        onChange={(e) => setV(e.target.value)}
        autoComplete="off"
        spellCheck={false}
      />
      <button type="submit" className="btn-brass" disabled={ctl.disabled || !v.trim()}>{ui.checkButton}</button>
    </form>
  );
}

/* ───────────────────────── Keypad ───────────────────────── */

function Keypad({ lock, ctl }: Inner<LockKeypad>) {
  const answer = String(lock.answer ?? "");
  const [v, setV] = useState("");
  const press = (d: string) => {
    if (ctl.disabled || v.length >= answer.length) return;
    const next = v + d;
    setV(next);
    if (next.length === answer.length) {
      const ok = next === answer;
      ctl.attempt(ok);
      if (!ok) window.setTimeout(() => setV(""), 700);
    }
  };
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2">
        {Array.from({ length: answer.length }).map((_, i) => (
          <div key={i} className="keypad-dot">{v[i] ?? ""}</div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" className="key-round" disabled={ctl.disabled} onClick={() => press(d)}>{d}</button>
        ))}
        <button type="button" className="key-round key-soft" disabled={ctl.disabled} onClick={() => setV("")}>✕</button>
        <button type="button" className="key-round" disabled={ctl.disabled} onClick={() => press("0")}>0</button>
        <button type="button" className="key-round key-soft" disabled={ctl.disabled} onClick={() => setV(v.slice(0, -1))}>{ui.backspaceButton}</button>
      </div>
    </div>
  );
}

/* ───────────────────────── Fields (coordinates) ───────────────────────── */

function Fields({ lock, ctl }: Inner<LockFields>) {
  const fields = lock.fields ?? [];
  const [v, setV] = useState<string[]>(fields.map(() => ""));
  return (
    <form
      className="flex flex-col items-center gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        ctl.attempt(fields.every((f, i) => f.answer.map(norm).includes(norm(v[i] ?? ""))));
      }}
    >
      <div className="flex gap-4 flex-wrap justify-center">
        {fields.map((f, i) => (
          <label key={i} className="flex flex-col items-center gap-1 text-xs uppercase tracking-widest opacity-80">
            {f.label}
            <span className="flex items-baseline gap-1">
              <input
                className="field-input w-24 text-center text-2xl"
                inputMode="numeric"
                value={v[i]}
                disabled={ctl.disabled}
                maxLength={4}
                onChange={(e) => setV(v.map((x, j) => (j === i ? e.target.value : x)))}
              />
              <span className="text-xl">{f.suffix}</span>
            </span>
          </label>
        ))}
      </div>
      <button type="submit" className="btn-brass" disabled={ctl.disabled}>{ui.checkButton}</button>
    </form>
  );
}

/* ───────────────────────── Sliders ───────────────────────── */

function Sliders({ lock, ctl }: Inner<LockSliders>) {
  const labels = lock.labels ?? [];
  const min = lock.min ?? 0;
  const max = lock.max ?? 9;
  const step = lock.step ?? 1;
  const tol = lock.tolerance ?? 0;
  const answer = lock.answer ?? [];
  const [v, setV] = useState<number[]>(labels.map(() => min));

  const check = () =>
    ctl.attempt(
      v.length === answer.length &&
        answer.every((a, i) => Math.abs(v[i] - a) <= tol)
    );
  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-[320px]">
      {labels.map((l, i) => (
        <label key={i} className="w-full flex flex-col gap-1.5">
          <span className="flex justify-between text-sm opacity-85">
            <span className="uppercase tracking-widest text-xs">{l}</span>
            <span className="slider-value">{v[i]}</span>
          </span>
          <input
            type="range"
            className="leaf-range"
            min={min}
            max={max}
             step={step}
            value={v[i]}
            onClick={check}
            disabled={ctl.disabled}
            onChange={(e) => setV(v.map((x, j) => (j === i ? Number(e.target.value) : x)))}
          />
          {/* <span className="flex justify-between text-[10px] opacity-60 px-1">
            {Array.from({ length: max - min + 1 }).map((_, k) => (
              <span key={k}>{min + k}</span>
            ))}
          </span> */}
        </label>
      ))}
      <button type="button" className="btn-brass" disabled={ctl.disabled} onClick={() => ctl.attempt(same(v, (lock.answer as number[]) ?? []))}>
        {ui.checkButton}
      </button>
    </div>
  );
}

/* ───────────────────────── Safe dial ───────────────────────── */

function Safe({ lock, ctl }: Inner<LockSafe>) {
  const max = lock.max ?? 40;
  const answer = (lock.answer as number[]) ?? [];
  const [val, setVal] = useState(0);
  const [entries, setEntries] = useState<number[]>([]);
  const ref = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const [isDrag, setIsDrag] = useState(false);

  const fromPointer = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    let ang = Math.atan2(dx, -dy);
    if (ang < 0) ang += Math.PI * 2;
    setVal(Math.round((ang / (Math.PI * 2)) * max) % max);
  };

  const lockIn = () => {
    const next = [...entries, val];
    setEntries(next);
    if (next.length === answer.length) {
      const ok = same(next, answer);
      ctl.attempt(ok);
      if (!ok) window.setTimeout(() => setEntries([]), 800);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <svg
        ref={ref}
        viewBox="-110 -110 220 220"
        width="230"
        height="230"
        className="touch-none select-none cursor-grab"
        onPointerDown={(e) => {
          if (ctl.disabled) return;
          dragging.current = true;
          setIsDrag(true);
          (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => {
          dragging.current = false;
          setIsDrag(false);
        }}
      >
        <circle r="104" fill="#1b2a33" stroke="#9ad0e4" strokeWidth="3" />
        <g style={{ transform: `rotate(${(val / max) * 360}deg)`, transition: isDrag ? "none" : "transform .25s ease" }}>
          <circle r="88" fill="#26414f" stroke="#cfeaf5" strokeOpacity=".5" />
          {Array.from({ length: max }).map((_, i) => {
            const a = (-i / max) * 360;
            const major = i % 5 === 0;
            return (
              <g key={i} transform={`rotate(${a})`}>
                <line y1="-88" y2={major ? -74 : -80} stroke="#e8f6fb" strokeWidth={major ? 2 : 1} />
                {major && (
                  <text y="-60" textAnchor="middle" fontSize="11" fill="#e8f6fb" transform="rotate(0)">{i}</text>
                )}
              </g>
            );
          })}
          <circle r="26" fill="#0f1b22" stroke="#9ad0e4" />
        </g>
        <path d="M0 -108 L-7 -96 H7 Z" fill="#ffd36e" />
        <text textAnchor="middle" y="6" fontSize="20" fill="#ffd36e" fontWeight="700">{val}</text>
      </svg>
      <div className="flex items-center gap-2">
        <button type="button" className="key-round" disabled={ctl.disabled} onClick={() => setVal((val - 1 + max) % max)}>◀</button>
        <div className="flex gap-1.5 min-w-[130px] justify-center">
          {answer.map((_, i) => (
            <span key={i} className="keypad-dot !w-10 !h-10 !text-base">{entries[i] ?? ""}</span>
          ))}
        </div>
        <button type="button" className="key-round" disabled={ctl.disabled} onClick={() => setVal((val + 1) % max)}>▶</button>
      </div>
      <div className="flex gap-3">
        <button type="button" className="btn-brass" disabled={ctl.disabled} onClick={lockIn}>{ui.setButton}</button>
        <button type="button" className="btn-ghost" disabled={ctl.disabled} onClick={() => setEntries([])}>{ui.clearButton}</button>
      </div>
    </div>
  );
}

/* ───────────────────────── Pattern ───────────────────────── */

function Pattern({ lock, ctl }: Inner<LockPattern>) {
  const size = lock.size ?? 3;
  const answer = (lock.answer as number[]) ?? [];
  const [path, setPath] = useState<number[]>([]);
  const drawing = useRef(false);
  const step = 200 / (size + 1);
  const pos = (i: number) => ({ x: step * ((i % size) + 1), y: step * (Math.floor(i / size) + 1) });

  const hit = (e: React.PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | SVGElement | null;
    const raw = el?.getAttribute?.("data-idx");
    if (raw == null) return;
    const idx = Number(raw);
    setPath((p) => (p.includes(idx) ? p : [...p, idx]));
  };

  const finish = () => {
    if (!drawing.current) return;
    drawing.current = false;
    if (path.length === 0) return;
    const ok = same(path, answer);
    ctl.attempt(ok);
    if (!ok) window.setTimeout(() => setPath([]), 600);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <svg
        viewBox="0 0 200 200"
        width="240"
        height="240"
        className="touch-none select-none rounded-3xl pattern-board"
        onPointerDown={(e) => {
          if (ctl.disabled) return;
          drawing.current = true;
          setPath([]);
          hit(e);
        }}
        onPointerMove={(e) => drawing.current && hit(e)}
        onPointerUp={finish}
        onPointerCancel={finish}
        onPointerLeave={finish}
      >
        {path.length > 1 && (
          <polyline points={path.map((i) => `${pos(i).x},${pos(i).y}`).join(" ")} fill="none" stroke="#ffd36e" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
        )}
        {Array.from({ length: size * size }).map((_, i) => {
          const { x, y } = pos(i);
          const on = path.includes(i);
          return (
            <g key={i} width={i}>
              <circle cx={x} cy={y} r={on ? 10 : 7} fill={on ? "#ffd36e" : "#cfe3c4"} opacity={on ? 1 : 0.7} />
              <circle cx={x} cy={y} r="22" fill="transparent" data-idx={i} />
            </g>
          );
        })}
      </svg>
      <button type="button" className="btn-ghost" disabled={ctl.disabled} onClick={() => setPath([])}>{ui.clearButton}</button>
    </div>
  );
}

/* ───────────────────────── Wrapper ───────────────────────── */

function LockBody({ lock, ctl }: { lock: LockConfig; ctl: Ctl }) {
  switch (lock.type) {
    case "dials":
      return <Dials lock={lock} ctl={ctl} />;
    case "letters":
      return <Letters lock={lock} ctl={ctl} />;
    case "sequence":
      return <Sequence lock={lock} ctl={ctl} />;
    case "morse":
      return <Morse lock={lock} ctl={ctl} />;
    case "grid":
      return <Grid lock={lock} ctl={ctl} />;
    case "text":
      return <TextLock lock={lock} ctl={ctl} />;
    case "keypad":
      return <Keypad lock={lock} ctl={ctl} />;
    case "fields":
      return <Fields lock={lock} ctl={ctl} />;
    case "sliders":
      return <Sliders lock={lock} ctl={ctl} />;
    case "safe":
      return <Safe lock={lock} ctl={ctl} />;
    case "pattern":
      return <Pattern lock={lock} ctl={ctl} />;
  }
}

export default function LockView({ tea, solved, onSolved }: { tea: Tea; solved: boolean; onSolved: () => void }) {
  const lock = tea.lock;
  const [status, setStatus] = useState<"idle" | "wrong" | "ok">(solved ? "ok" : "idle");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach((x) => window.clearTimeout(x));
  }, []);

  const attempt = (ok: boolean) => {
    if (ok) {
      setStatus("ok");
      timers.current.push(window.setTimeout(onSolved, 1300));
    } else {
      setStatus("wrong");
      timers.current.push(window.setTimeout(() => setStatus("idle"), 800));
    }
  };

  const ctl: Ctl = { attempt, disabled: status === "ok" };

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <Padlock open={status === "ok"} wrong={status === "wrong"} />
      <div>
        <h3 className="font-display text-2xl leading-tight">{lock.title}</h3>
        <p className="mt-2 text-[15px] leading-relaxed opacity-85 max-w-[380px]">{lock.prompt}</p>
      </div>
      {!solved && (
        <div className="w-full flex justify-center">
          <LockBody lock={lock} ctl={ctl} />
        </div>
      )}
      <p className={`h-6 text-sm tracking-wide ${status === "wrong" ? "text-red-300" : "text-emerald-300"}`}>
        {status === "wrong" ? ui.lockWrong : status === "ok" ? ui.lockOpened : "\u00a0"}
      </p>
    </div>
  );
}
