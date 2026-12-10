import { useEffect, useState } from 'react';
import { PORTRAIT_URL } from '../content';
import { readStatus } from '../status';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The 44px avatar. Hover, focus or tap it and a speech bubble says what
 * Utkarsh is probably doing right now, by Riverside time (src/status.ts).
 */
export function Avatar() {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [s, setS] = useState(() => readStatus(true));
  const showing = open || hover;

  // Animate the little ASCII frame only while the bubble is up.
  useEffect(() => {
    setS(readStatus(reducedMotion() || !showing));
    if (!showing || reducedMotion()) return;
    const id = setInterval(() => setS(readStatus(false)), 120);
    return () => clearInterval(id);
  }, [showing]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Escape') return;
      if (e instanceof PointerEvent && (e.target as Element).closest?.('.avatar')) return;
      setOpen(false);
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', close); };
  }, [open]);

  return (
    <button
      type="button"
      className="avatar"
      data-open={showing || undefined}
      aria-expanded={open}
      aria-label={`What I'm doing now: ${s.label}`}
      onClick={() => setOpen(o => !o)}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true); }}
      onPointerLeave={() => setHover(false)}
      onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setHover(true); }}
      onBlur={() => setHover(false)}
    >
      {PORTRAIT_URL
        ? <img className="avatar-face" src={PORTRAIT_URL} alt="" width={44} height={44} decoding="async" />
        : <span className="avatar-face avatar-initials" aria-hidden="true">UR</span>}
      <span className="bubble" aria-hidden="true">
        <span className="bubble-dot bubble-dot-1" />
        <span className="bubble-dot bubble-dot-2" />
        <span className="bubble-body">
          {s.label}
          <span className="bubble-anim">{s.frame}</span>
        </span>
      </span>
    </button>
  );
}
