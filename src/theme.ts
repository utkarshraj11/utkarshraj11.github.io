// Light / dark / follow the system. Dark until the visitor picks otherwise; the
// choice is kept in localStorage, and an inline script in index.html applies it
// before first paint so there's no flash.
import { useSyncExternalStore } from 'react';
import type { Theme } from './sky/palette';

export type ThemeChoice = 'system' | 'light' | 'dark';
export const THEME_CHOICES: readonly ThemeChoice[] = ['system', 'light', 'dark'];

const KEY = 'theme';
/** What a first visit gets. Keep in step with the inline script in index.html. */
const DEFAULT: ThemeChoice = 'dark';
const media = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set<() => void>();

function readChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'light' || v === 'dark' || v === 'system') return v;
  } catch { /* storage blocked */ }
  return DEFAULT;
}

let choice = readChoice();
const resolve = (): Theme => (choice === 'system' ? (media.matches ? 'dark' : 'light') : choice);
let theme = resolve();

function apply() {
  theme = resolve();
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#151412' : '#f8f7f4');
  listeners.forEach(l => l());
}

media.addEventListener('change', () => { if (choice === 'system') apply(); });
window.addEventListener('storage', e => { if (e.key === KEY) { choice = readChoice(); apply(); } });
apply();

export function setThemeChoice(next: ThemeChoice) {
  choice = next;
  try {
    if (next === DEFAULT) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch { /* storage blocked: still applies for this visit */ }
  apply();
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** The user's choice (system / light / dark) and what it resolves to right now. */
export function useTheme() {
  const c = useSyncExternalStore(subscribe, () => choice);
  const t = useSyncExternalStore(subscribe, () => theme);
  return { choice: c, theme: t };
}
