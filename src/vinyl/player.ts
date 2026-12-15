// One record player for the whole page: the header draws it, the caption's
// button and a click on the deck both work it.
import { useSyncExternalStore } from 'react';
import { Tune } from './tune';

export const tune = new Tune();

let playing = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach(fn => fn());

export function toggle() {
  if (playing) {
    tune.pause();
    playing = false;
  } else {
    // On iPhone, let the record play even with the ringer switched to silent.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
    tune.play().catch(() => { playing = false; emit(); });
    playing = true;
  }
  emit();
}

export const isPlaying = () => playing;

export function usePlaying() {
  return useSyncExternalStore(fn => { subs.add(fn); return () => subs.delete(fn); }, isPlaying, () => false);
}
