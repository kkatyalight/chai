"use client";

import { useSyncExternalStore } from "react";
import { content } from "./types";

export type TeaProgress = {
  /** Загадка решена. */
  solved?: boolean;
  /** Прочитана карточка «кратко о чае» — переходим к оценке. */
  tasted?: boolean;
  rating?: number;
  picks?: string[];
  /** Оценка отправлена — открыто полное досье. */
  done?: boolean;
  hit?: number;
};
export type Progress = Record<string, TeaProgress>;

const KEY = content.meta.storageKey;
const EMPTY: Progress = {};
const listeners = new Set<() => void>();
let cacheRaw: string | null | undefined;
let cacheVal: Progress = EMPTY;

function read(): Progress {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cacheVal;
  }
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      cacheVal = raw ? (JSON.parse(raw) as Progress) : EMPTY;
    } catch {
      cacheVal = EMPTY;
    }
  }
  return cacheVal;
}

function write(next: Progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    cacheRaw = undefined;
    cacheVal = next;
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function updateTea(id: string, patch: TeaProgress) {
  const cur = read();
  write({ ...cur, [id]: { ...cur[id], ...patch } });
}

export function resetProgress() {
  write({});
}

/** Сколько этапов пройдено: 0 — загадка, 1 — о чае, 2 — оценка, 3 — досье. */
export type Stage = 0 | 1 | 2 | 3;

export function stageOf(p: TeaProgress | undefined): Stage {
  if (!p?.solved) return 0;
  if (!p.tasted) return 1;
  if (!p.done) return 2;
  return 3;
}

/** Самый дальний доступный этап. */
export const STAGES = 4;
