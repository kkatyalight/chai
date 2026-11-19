"use client";

/**
 * Расписание открытия пакетиков.
 *
 * Даты заданы в teas.json → schedule.dates в формате "01.12.2026"
 * (опционально с временем: "01.12.2026 09:30"). Момент сравнивается
 * с текущим временем по Москве (UTC+3, без перехода на летнее время),
 * поэтому вся арифметика ведётся в UTC-миллисекундах и не зависит
 * от часового пояса устройства.
 *
 * Проверка «можно ли открыть» НЕ выполняется каждую секунду: глобальный
 * тикер сам выбирает период — раз в 5 минут, если до ближайшей границы
 * больше двух суток, раз в минуту, раз в 15 секунд, и только в последние
 * полторы минуты перед открытием переходит на секундный шаг. Плюс
 * немедленная перепроверка, когда вкладка снова становится видимой.
 */

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { content } from "./types";

const OFFSET_MS = (content.schedule.utcOffsetHours ?? 3) * 3_600_000;
const MIN = 60_000;
const HOUR = 3_600_000;

const MONTHS = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];
const WEEKDAYS = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];

const pad = (n: number) => String(n).padStart(2, "0");

/* ───────────────────────── Разбор и форматирование ───────────────────────── */

/** "01.12.2026" | "01.12.2026 09:30" → UTC-миллисекунды этого момента по Москве. */
export function parseOpenDate(raw: string): number | null {
  const m = raw.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})(?:[ T](\d{2}):(\d{2}))?$/);
  if (!m) return null;
  const [, dd, mm, yyyy, hh, mi] = m;
  const asUtc = Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd), Number(hh ?? 0), Number(mi ?? 0), 0, 0);
  if (Number.isNaN(asUtc)) return null;
  return asUtc - OFFSET_MS;
}

/** Календарные поля момента, пересчитанные в московское время. */
export function moscowParts(ts: number) {
  const d = new Date(ts + OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hours: d.getUTCHours(),
    minutes: d.getUTCMinutes(),
    seconds: d.getUTCSeconds(),
    weekday: d.getUTCDay(),
  };
}

/** "01.12.2026" — тот же формат, что в настройке. */
export function formatShort(ts: number) {
  const p = moscowParts(ts);
  return `${pad(p.day)}.${pad(p.month)}.${p.year}`;
}

/** "1 декабря 2026, 09:30" */
export function formatLong(ts: number) {
  const p = moscowParts(ts);
  const date = `${p.day} ${MONTHS[p.month - 1]} ${p.year}`;
  return p.hours === 0 && p.minutes === 0 ? date : `${date}, ${pad(p.hours)}:${pad(p.minutes)}`;
}

export function formatWeekday(ts: number) {
  return WEEKDAYS[moscowParts(ts).weekday];
}

/** "1 декабря 2026" + "вторник" */
export function formatHuman(ts: number) {
  const p = moscowParts(ts);
  return `${p.day} ${MONTHS[p.month - 1]} ${p.year}`;
}

export type Countdown = {
  total: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** Как часто сейчас имеет смысл обновлять цифры. */
  tick: number;
};

export function countdown(target: number, now: number): Countdown {
  const total = Math.max(0, target - now);
  const days = Math.floor(total / (24 * HOUR));
  const hours = Math.floor((total % (24 * HOUR)) / HOUR);
  const minutes = Math.floor((total % HOUR) / MIN);
  const seconds = Math.floor((total % MIN) / 1000);
  const tick = total <= 0 ? 1000 : total < MIN ? 250 : total < HOUR ? 1000 : total < 48 * HOUR ? 15_000 : 60_000;
  return { total, days, hours, minutes, seconds, tick };
}

/** "2 дня", "5 дней", "21 день" */
export function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

/* ───────────────────────── Адаптивный тикер «сейчас» ───────────────────────── */

type Sub = (now: number) => void;

const subs = new Set<Sub>();
let boundaries: number[] = [];
let handle: ReturnType<typeof setTimeout> | null = null;
let windowBound = false;

function nearest(now: number) {
  let best: number | null = null;
  for (const b of boundaries) {
    if (b > now && (best === null || b < best)) best = b;
  }
  return best;
}

function delayFor(now: number) {
  const next = nearest(now);
  if (next === null) return 5 * MIN;
  const left = next - now;
  if (left <= 90_000) return 1000; // последняя минута с небольшим — следим посекундно
  if (left <= 2 * HOUR) return 15_000;
  if (left <= 48 * HOUR) return MIN;
  return 5 * MIN;
}

function schedule() {
  const now = Date.now();
  let wait = delayFor(now);
  const next = nearest(now);
  if (next !== null) wait = Math.min(wait, Math.max(300, next - now + 50)); // не проспать границу
  handle = setTimeout(tick, wait);
}

function tick() {
  const now = Date.now();
  subs.forEach((s) => s(now));
  schedule();
}

function bindWindow() {
  if (windowBound || typeof window === "undefined") return;
  windowBound = true;
  const resync = () => {
    if (handle !== null) clearTimeout(handle);
    tick();
  };
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") resync();
  });
  window.addEventListener("focus", resync);
  window.addEventListener("online", resync);
}

/** Задать точки, к которым тикер должен «просыпаться» вовремя. */
export function setBoundaries(next: number[]) {
  const changed = next.length !== boundaries.length || next.some((v, i) => v !== boundaries[i]);
  boundaries = next;
  if (!changed || handle === null) return;
  clearTimeout(handle);
  schedule();
}

function subscribeNow(sub: Sub) {
  subs.add(sub);
  bindWindow();
  if (handle === null) schedule();
  return () => {
    subs.delete(sub);
    if (subs.size === 0 && handle !== null) {
      clearTimeout(handle);
      handle = null;
    }
  };
}

/** Текущее время. Перерисовка — с частотой, которая нужна прямо сейчас. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => subscribeNow(setNow), []);
  return now;
}

const ZERO: Countdown = { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0, tick: 1000 };

/**
 * Отдельный тикер для обратного отсчёта на весь экран.
 * Сам подбирает период: чем ближе открытие, тем чаще обновляются цифры.
 */
export function useCountdown(target: number | null): Countdown {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (target === null) return;
    let id: ReturnType<typeof setTimeout> | undefined;
    const scheduleNext = (from: number) => {
      id = setTimeout(() => {
        const t = Date.now();
        setNow(t);
        scheduleNext(t);
      }, countdown(target, from).tick);
    };
    scheduleNext(Date.now());
    return () => {
      if (id !== undefined) clearTimeout(id);
    };
  }, [target]);
  return useMemo(() => (target === null ? ZERO : countdown(target, now)), [target, now]);
}

/* ───────────────────────── Режим отладки «отключить таймер» ───────────────────────── */

export type TimerOverride = "config" | "on" | "off";

const OVERRIDE_KEY = `${content.meta.storageKey}:timer`;

let overrideCache: TimerOverride | null = null;
const overrideSubs = new Set<() => void>();

function readOverride(): TimerOverride {
  try {
    // ?timer=off / ?timer=on — быстрый способ посмотреть оба режима
    const q = new URLSearchParams(window.location.search).get("timer");
    if (q === "off" || q === "on") return q;
    const saved = window.localStorage.getItem(OVERRIDE_KEY);
    if (saved === "off" || saved === "on") return saved;
  } catch {
    /* localStorage может быть недоступен — остаёмся на json-настройке */
  }
  return "config";
}

function getOverride(): TimerOverride {
  if (overrideCache === null) overrideCache = readOverride();
  return overrideCache;
}

function subscribeOverride(cb: () => void) {
  overrideSubs.add(cb);
  return () => {
    overrideSubs.delete(cb);
  };
}

function writeOverride(next: TimerOverride) {
  overrideCache = next;
  try {
    window.localStorage.setItem(OVERRIDE_KEY, next);
  } catch {
    /* ignore */
  }
  overrideSubs.forEach((cb) => cb());
}

/**
 * Режим отладки. Приоритет: ?timer=… → переключатель в HUD → schedule.debugDisableTimer.
 */
export function useTimerMode() {
  const override = useSyncExternalStore(subscribeOverride, getOverride, () => "config" as TimerOverride);
  const configOff = content.schedule.debugDisableTimer === true;
  const timerOff = override === "config" ? configOff : override === "off";
  const toggle = useCallback(() => writeOverride(timerOff ? "on" : "off"), [timerOff]);
  return { timerOff, ready: true, configOff, override, toggle };
}

/* ───────────────────────── Расписание по пакетикам ───────────────────────── */

export type Slot = {
  /** Момент открытия в UTC-мс, либо null, если дата не задана/не разобрана. */
  at: number | null;
  /** Дата ровно в том виде, как записана в json. */
  raw: string;
};

export function useSchedule(): Slot[] {
  return useMemo(
    () =>
      content.teas.map((tea, i) => {
        const raw = tea.openDate ?? content.schedule.dates[i] ?? "";
        return { at: raw ? parseOpenDate(raw) : null, raw };
      }),
    [],
  );
}

/** Сообщаем тикеру, к каким границам надо просыпаться. */
export function useScheduleBoundaries(slots: Slot[], active: boolean) {
  useEffect(() => {
    if (!active) return;
    const now = Date.now();
    setBoundaries(slots.map((s) => s.at).filter((v): v is number => v !== null && v > now));
  }, [slots, active]);
}
