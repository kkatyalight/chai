import raw from "@/data/teas.json";

/* ——— Brewing ——— */

export type Brewing = {
  temperature: string;
  ratio: string;
  vessel: string;
  steepTime: string;
  steeps: string;
  rinse: boolean;
  notes: string;
};

/* ——— Lock configs ——— */

export type LockDials = {
  type: "dials";
  title: string;
  prompt: string;
  count: number;
  answer: string;
};

export type LockLetters = {
  type: "letters";
  title: string;
  prompt: string;
  count: number;
  alphabet: string;
  answer: string;
};

export type LockText = {
  type: "text";
  title: string;
  prompt: string;
  display?: string;
  length: number;
  placeholder: string;
  answer: string[];
};

export type LockMorse = {
  type: "morse";
  title: string;
  prompt: string;
  answer: string;
};

export type LockGrid = {
  type: "grid";
  title: string;
  prompt: string;
  size: number;
  answer: number[];
};

export type LockPattern = {
  type: "pattern";
  title: string;
  prompt: string;
  size: number;
  answer: number[];
};

export type LockSafe = {
  type: "safe";
  title: string;
  prompt: string;
  max: number;
  answer: number[];
};

export type LockSliders = {
  type: "sliders";
  title: string;
  prompt: string;
  labels: string[];
  min: number;
  max: number;
  step?: number;
  tolerance?: number;
  answer: number[];
};

export type LockKeypad = {
  type: "keypad";
  title: string;
  prompt: string;
  answer: string;
};

type SequencePoolItem = {
  id: string;
  glyph: string;
  label?: string;
  color?: string;
};

export type LockSequence = {
  type: "sequence";
  variant: "arrows" | "glyph" | "color" | "moon" | "hanzi";
  title: string;
  prompt: string;
  length: number;
  repeat: boolean;
  pool: SequencePoolItem[];
  answer: string[];
};

export type LockFields = {
  type: "fields";
  title: string;
  prompt: string;
  fields: { label: string; suffix: string; answer: string[] }[];
};

export type LockConfig =
  | LockDials
  | LockLetters
  | LockText
  | LockMorse
  | LockGrid
  | LockPattern
  | LockSafe
  | LockSliders
  | LockKeypad
  | LockSequence
  | LockFields;

/* ——— Tea ——— */

export type Tea = {
  id: string;
  number: number;
  shape: string;
  name: string;
  hanzi: string;
  pinyin: string;
  type: string;
  origin: string;
  vibe: string[];
  tags: string[];
  design: {
    palette: [string, string, string, string];
    /** путь к картинке чая (public/), основной способ показа */
    image: string;
    /** запасной рисунок, если нет image; в текущих данных не задан */
    motif?: string;
  };
  authorNote: string;
  lock: LockConfig;
  description: string;
  brewing: Brewing;
  legend: string;
  fullDescription: string;
  shopUrl: string;
};

export type Content = {
  meta: { title: string; subtitle: string; storageKey: string };
  ui: Record<string, string> & {
    stageNames: string[];
    stageSubtitles: string[];
  };
  tagGroups: { id: string; label: string }[];
  tags: { id: string; label: string; group: string }[];
  shapes: Record<string, string>;
  teas: Tea[];
};

export const content = raw as unknown as Content;

export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
