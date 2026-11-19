import raw from "@/data/teas.json";

export type PoolItem = { id: string; glyph?: string; color?: string; label?: string };

export type LockConfig = {
  type:
    | "dials"
    | "letters"
    | "sequence"
    | "morse"
    | "grid"
    | "text"
    | "keypad"
    | "fields"
    | "sliders"
    | "safe"
    | "pattern";
  title: string;
  prompt: string;
  // dials / letters
  count?: number;
  alphabet?: string;
  // sequence
  variant?: "arrows" | "glyph" | "moon" | "color" | "hanzi";
  length?: number;
  repeat?: boolean;
  pool?: PoolItem[];
  // text
  display?: string;
  placeholder?: string;
  // fields
  fields?: { label: string; suffix?: string; answer: string[] }[];
  // sliders
  labels?: string[];
  min?: number;
  max?: number;
  // grid / pattern
  size?: number;
  // answers: string | string[] | number[]
  answer?: string | string[] | number[];
};

export type Tea = {
  id: string;
  number: number;
  name: string;
  hanzi: string;
  pinyin: string;
  type: string;
  origin: string;
  vibe: string[];
  tags: string[];
  design: { shape: string; motif: string; palette: [string, string, string, string]; image: string };
  pouchHint: string;
  authorNote: string;
  lock: LockConfig;
  description: string;
  legend: string;
  image: string;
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
