import { useEffect, useRef } from 'react';
import { Grid, draw, ramp } from '../ascii/grid';
import { deckLook, type Theme } from '../sky/palette';
import { armAngle, buildDeck, needle, onDeck, shadeDeck, type Deck, type VisualNote } from '../vinyl/deck';
import { isPlaying, toggle, tune, usePlaying } from '../vinyl/player';

const FPS = 24;
const REVEAL_MS = 1200;
const FONT_PX = 9;
const FONT = `500 ${FONT_PX}px "JetBrains Mono", ui-monospace, monospace`;
const OMEGA = (33.333 / 60) * Math.PI * 2; // 33⅓ rpm
let revealed = false; // resolve from noise once per visit

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (x: number) => x * x * (3 - 2 * x);

/**
 * The header: a record player in characters. Press play and the arm comes
 * over, the platter spins up, and the tune unfurls from the needle as a staff
 * carrying its notes across the page. Decorative (aria-hidden); the caption's
 * button is the real control.
 */
export function Turntable({ theme }: { theme: Theme }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const look = useRef(deckLook(theme));
  const wake = useRef<() => void>(() => {});
  const playing = usePlaying();

  useEffect(() => { look.current = deckLook(theme); wake.current(); }, [theme]);
  useEffect(() => { wake.current(); }, [playing]);

  useEffect(() => {
    const el = wrap.current!, cv = canvas.current!;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let grid: Grid | null = null, deck: Deck | null = null;
    let cw = FONT_PX * 0.6, w = 0, h = 0, fontReady = false, disposed = false;
    let fade: (x: number, y: number) => number = () => 1;
    const ch = FONT_PX;
    const t0 = performance.now();
    const revealFrom = revealed || reducedMotion() ? -Infinity : t0;
    revealed = true;

    // The machine's state, advanced each frame.
    let rot = 0, omega = 0, armT = 0, ribbon = 0, reach = 0, level = 0, played = 0;
    const notes: VisualNote[] = [];
    let raf = 0, lastStep = 0, lastDraw = 0;
    let scrolling = false, settle = 0;

    function layout(force = false) {
      const rect = el.getBoundingClientRect();
      const nw = Math.round(rect.width), nh = Math.round(rect.height);
      if (!nw || !nh || (!force && grid && nw === w && nh === h)) return false;
      w = nw; h = nh;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.font = FONT;
      cw = ctx!.measureText('M').width || FONT_PX * 0.6;
      grid = new Grid(Math.ceil(w / cw), Math.ceil(h / ch));
      // Line the deck up with the text column below it.
      const column = document.querySelector<HTMLElement>('.column');
      const left = column ? column.getBoundingClientRect().left - rect.left + parseFloat(getComputedStyle(column).paddingLeft) : 24;
      deck = buildDeck(w, h, left);
      const stops: [number, number][] = [[0, 1], [w - 160, 1], [w - 20, 0]];
      fade = x => ramp(stops, x);
      return true;
    }

    const speed = () => 64 * Math.max(0.75, deck?.S ?? 1);

    function frame(now: number) {
      if (!grid || !deck || !fontReady) return;
      const still = reducedMotion();
      const t = (now - t0) / 1000;
      const progress = Math.min(1, played / 240); // the arm creeps inward as the side plays
      const arm = deck.rest + (armAngle(deck, 0.93 - 0.4 * progress) - deck.rest) * ease(armT);
      shadeDeck(grid, deck, {
        cw, ch, t, look: look.current, rot, arm,
        lowered: ease(Math.max(0, armT - 0.6) / 0.4),
        led: isPlaying() ? 1 : 0,
        ribbon, reach, level, notes, speed: speed(), still,
      });
      ctx!.clearRect(0, 0, w, h);
      draw(ctx!, grid, { cw, ch, fontPx: FONT_PX, font: FONT, bg: look.current.bg, floor: look.current.floor, reveal: Math.min(1, (now - revealFrom) / REVEAL_MS), t, fade });
    }

    /** Advance the machine by dt seconds. True while anything is still moving. */
    function advance(dt: number, t: number) {
      const on = isPlaying(), still = reducedMotion();
      if (still) {
        omega = 0; armT = on ? 1 : 0; ribbon = on ? 1 : 0; reach = on ? 1e4 : 0;
      } else {
        omega = on ? omega + (OMEGA - omega) * (1 - Math.exp(-dt / 0.3)) : Math.max(0, omega - (OMEGA * dt) / 1.2);
        rot += omega * dt;
        // The arm swings over, then sets down; on stop it lifts after the platter starts to slow.
        armT = on ? Math.min(1, armT + dt / 0.7) : omega < OMEGA * 0.7 ? Math.max(0, armT - dt / 0.9) : armT;
        ribbon = on && armT >= 1 ? Math.min(1, ribbon + dt / 1.2) : Math.max(0, ribbon - dt / 1.1);
        if (ribbon === 0) reach = 0;
        else if (on) reach += speed() * 1.8 * dt;
      }
      if (on) played += dt;
      level += ((on ? tune.level() : 0) - level) * (1 - Math.exp(-dt / 0.12));

      if (!deck) return false;
      for (const n of tune.drain()) {
        if (still) {
          // No travel: lay each note down along the staff, newest at the far end.
          const nx = needle(deck, deck.rest + (armAngle(deck, 0.9) - deck.rest))[0];
          notes.forEach(m => { m.x = (m.x ?? 0) - 26; });
          notes.push({ born: t, midi: n.midi, beats: n.beats, index: n.index, x: Math.min(w - 60, nx + 380) });
          while (notes.length && (notes[0].x ?? 0) < nx + 30) notes.shift();
        } else {
          notes.push({ born: t, midi: n.midi, beats: n.beats, index: n.index });
        }
      }
      if (!still) {
        const nx = needle(deck, deck.rest)[0];
        while (notes.length && nx + (t - notes[0].born) * speed() > w + 30) notes.shift();
      }
      if (!on && ribbon === 0) notes.length = 0;
      return on || omega > 0.001 || (armT > 0 && armT < 1) || ribbon > 0 || notes.length > 0;
    }

    function step(now: number) {
      raf = 0;
      const dt = Math.min(0.1, (now - (lastStep || now)) / 1000);
      lastStep = now;
      const moving = advance(dt, (now - t0) / 1000);
      const revealing = now - revealFrom < REVEAL_MS;
      // Hold the picture while the page scrolls; mid-scroll redraws flicker on phones.
      if (!scrolling && now - lastDraw >= 1000 / FPS - 2) { lastDraw = now; frame(now); }
      if ((moving || revealing) && !document.hidden) raf = requestAnimationFrame(step);
      else { lastStep = 0; frame(now); }
    }
    const kick = () => { if (!raf && fontReady) raf = requestAnimationFrame(step); };
    wake.current = kick;

    const onScroll = () => { scrolling = true; clearTimeout(settle); settle = window.setTimeout(() => { scrolling = false; }, 180); };
    const local = (e: MouseEvent) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
    const onMove = (e: PointerEvent) => { if (deck) cv.style.cursor = onDeck(deck, ...local(e)) ? 'pointer' : ''; };
    const onClick = (e: MouseEvent) => { if (deck && onDeck(deck, ...local(e))) toggle(); };
    const onVis = () => { if (!document.hidden) kick(); };

    layout();
    const ro = new ResizeObserver(() => { if (layout()) frame(performance.now()); });
    ro.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('click', onClick);

    document.fonts.load(FONT).catch(() => {}).finally(() => {
      if (disposed) return;
      fontReady = true;
      layout(true);
      cv.dataset.ready = '';
      kick();
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('click', onClick);
      clearTimeout(settle);
      wake.current = () => {};
    };
  }, []);

  return (
    <div ref={wrap} className="deck" aria-hidden="true">
      <canvas ref={canvas} className="deck-canvas" />
    </div>
  );
}
