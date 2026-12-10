// One shared "now in Riverside", refreshed every 30 s while the tab is visible.
import { useSyncExternalStore } from 'react';
import { skyMoment, type SkyMoment } from './sun';

let current: SkyMoment = skyMoment();
const listeners = new Set<() => void>();
let timer = 0;

function tick() {
  const next = skyMoment();
  const changed = next.clock !== current.clock || next.label !== current.label;
  current = next;
  if (changed) listeners.forEach(l => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  if (listeners.size === 1) {
    timer = window.setInterval(() => { if (!document.hidden) tick(); }, 30_000);
    document.addEventListener('visibilitychange', onVisible);
  }
  return () => {
    listeners.delete(l);
    if (listeners.size === 0) { clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); }
  };
}
const onVisible = () => { if (!document.hidden) tick(); };

export const getMoment = () => current;
export const useMoment = () => useSyncExternalStore(subscribe, getMoment);
