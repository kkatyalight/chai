"use client";

import { useSyncExternalStore } from "react";
import { content } from "./types";

export type TeaProgress = {
  solved?: boolean;
  rating?: number;
  picks?: string[];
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

/** 0 = lock, 1 = rating, 2 = info */
export function stageOf(p: TeaProgress | undefined): 0 | 1 | 2 {
  if (!p?.solved) return 0;
  if (!p.done) return 1;
  return 2;
}
