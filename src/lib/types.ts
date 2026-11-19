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
  // dials / letters / morse ("ru" | "en")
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

/** Как заваривать: короткая карточка для этапа «О чае». */
export type Brewing = {
  vessel: string;
  temp: string;
  ratio: string;
  rinses?: string;
  time: string;
  pours: string;
  alternative?: string;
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
  /** Что изображает генеративная графика пакетика. */
  artHint: string;
  /** Подсказка автору: что физически лежит в пакетике. Не показывается игроку. */
  authorNote: string;
  lock: LockConfig;
  brewing: Brewing;
  description: string;
  legend: string;
  /** Фотография чая для досье (если оставить пустой — рисуется графика). */
  photo?: string;
  image?: string;
  shopUrl: string;
  /** Персональная дата открытия; перекрывает schedule.dates по порядку. */
  openDate?: string;
  /** Черновик: помечаем, что данные ещё надо уточнить. */
  draft?: boolean;
  draftNote?: string;
};

export type Schedule = {
  timezone: string;
  utcOffsetHours: number;
  dateFormat: string;
  /** Режим отладки: true — таймер не работает, все пакетики открыты. */
  debugDisableTimer: boolean;
  /** Даты открытия по порядку пакетиков, формат "01.12.2026". */
  dates: string[];
};

export type Content = {
  meta: { title: string; subtitle: string; tagLimit: number; storageKey: string };
  schedule: Schedule;
  ui: Record<string, string> & {
    stageNames: string[];
    stageTitles: string[];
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
