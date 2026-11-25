import raw from "@/data/teas.json";

export type PoolItem = { id: string; glyph?: string; color?: string; label?: string };

// export type LockConfig = {
//   type:
//     | "dials"
//     | "letters"
//     | "sequence"
//     | "morse"
//     | "grid"
//     | "text"
//     | "keypad"
//     | "fields"
//     | "sliders"
//     | "safe"
//     | "pattern";
//   title: string;
//   prompt: string;
//   // dials / letters
//   count?: number;
//   alphabet?: string;
//   // sequence
//   variant?: "arrows" | "glyph" | "moon" | "color" | "hanzi";
//   length?: number;
//   repeat?: boolean;
//   pool?: PoolItem[];
//   // text
//   display?: string;
//   placeholder?: string;
//   // fields
//   fields?: { label: string; suffix?: string; answer: string[] }[];
//   // sliders
//   labels?: string[];
//   min?: number;
//   max?: number;
//   // grid / pattern
//   size?: number;
//   // answers: string | string[] | number[]
//   answer?: string | string[] | number[];
// };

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

type LockDials = {
  type: "dials";
  title: string;
  prompt: string;
  count: number;
  answer: string;
};

type LockLetters = {
  type: "letters";
  title: string;
  prompt: string;
  count: number;
  alphabet: string;
  answer: string;
};

type LockText = {
  type: "text";
  title: string;
  prompt: string;
  display?: string;
  length: number;
  placeholder: string;
  answer: string[];
};

type LockMorse = {
  type: "morse";
  title: string;
  prompt: string;
  answer: string;
};

type LockGrid = {
  type: "grid";
  title: string;
  prompt: string;
  size: number;
  answer: number[];
};

type LockPattern = {
  type: "pattern";
  title: string;
  prompt: string;
  size: number;
  answer: number[];
};

type LockSafe = {
  type: "safe";
  title: string;
  prompt: string;
  max: number;
  answer: number[];
};

type LockSliders = {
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

type LockKeypad = {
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

type LockSequence = {
  type: "sequence";
  variant: "arrows" | "glyph" | "color" | "moon" | "hanzi";
  title: string;
  prompt: string;
  length: number;
  repeat: boolean;
  pool: SequencePoolItem[];
  answer: string[];
};

type LockFields = {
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
    image: string;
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
  meta: { title: string; subtitle: string; tagLimit: number; storageKey: string };
  ui: Record<string, string> & {
    stageNames: string[];
    stageSubtitles: string[];
    resultTiers: { min: number; text: string }[];
  };
  tagGroups: { id: string; label: string }[];
  tags: { id: string; label: string; group: string }[];
  shapes: Record<string, string>;
  teas: Tea[];
};

export const content = raw as unknown as Content;

export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
