import { useId, useLayoutEffect, useRef } from 'react';
import { THEME_CHOICES, setThemeChoice, useTheme } from '../theme';
import { Chevron } from './Icons';

/** "system ▾" in the masthead; opens a small menu of system / light / dark (native popover). */
export function ThemePicker() {
  const { choice, theme } = useTheme();
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Pin the popover under its button (top-layer popovers don't follow layout).
  useLayoutEffect(() => {
    const m = menu.current!, b = button.current!;
    const place = (e: Event) => {
      if ((e as ToggleEvent).newState !== 'open') return;
      const r = b.getBoundingClientRect();
      m.style.top = `${Math.round(r.bottom + window.scrollY + 6)}px`;
      m.style.left = `${Math.round(Math.max(8, Math.min(r.right - m.offsetWidth, window.innerWidth - m.offsetWidth - 8)))}px`;
      m.querySelector<HTMLInputElement>('input:checked')?.focus();
    };
    m.addEventListener('toggle', place);
    return () => m.removeEventListener('toggle', place);
  }, []);

  return (
    <>
      <button ref={button} type="button" className="nav-link theme-button" popoverTarget={`${id}-menu`} aria-label={`Theme: ${choice}`}>
        <span aria-hidden="true">{choice}</span>
        <Chevron className="theme-chevron" />
      </button>
      <div ref={menu} id={`${id}-menu`} popover="auto" className="theme-menu">
        <fieldset>
          <legend className="sr-only">Theme</legend>
          {THEME_CHOICES.map(c => (
            <label key={c} className="theme-option">
              <input
                type="radio"
                name={`${id}-theme`}
                value={c}
                checked={choice === c}
                onChange={() => setThemeChoice(c)}
                onKeyDown={e => { if (e.key === 'Enter') menu.current?.hidePopover(); }}
              />
              <span className="theme-dot" aria-hidden="true" />
              <span>{c}</span>
              {c === 'system' && <span className="theme-hint">{choice === 'system' ? theme : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'}</span>}
            </label>
          ))}
        </fieldset>
      </div>
    </>
  );
}
