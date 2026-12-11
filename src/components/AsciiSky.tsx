import { useEffect, useRef } from 'react';
import { Grid, draw } from '../ascii/grid';
import { skyLook, type Theme } from '../sky/palette';
import { buildRidges, shadeSky, type Ridges } from '../sky/sky';
import type { SkyMoment } from '../sky/sun';

const FPS = 10;
const REVEAL_MS = 1400;
/** Extra canvas below the sky band that fades out behind the masthead. Keep in step with --sky-tail. */
const TAIL = 150;
const FONT_PX = 9;
const FONT = `500 ${FONT_PX}px "JetBrains Mono", ui-monospace, monospace`;
let revealed = false; // resolve from noise once per visit, not on every route change

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Riverside's sky as it is right now, drawn in characters: every cell a glyph
 * whose density and tint come from the shaded sky behind it. Decorative
 * (aria-hidden); the caption under it says the same thing in words.
 */
export function AsciiSky({ theme, moment }: { theme: Theme; moment: SkyMoment }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ moment, look: skyLook(theme, moment) });
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    live.current = { moment, look: skyLook(theme, moment) };
    redraw.current();
  }, [theme, moment]);

  useEffect(() => {
    const el = wrap.current!, cv = canvas.current!;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let grid: Grid | null = null, ridges: Ridges | null = null;
    let cw = FONT_PX * 0.6, w = 0, h = 0;
    const ch = FONT_PX;
    const t0 = performance.now();
    const revealFrom = revealed || reducedMotion() ? -Infinity : t0;
    revealed = true;
    let raf = 0, last = 0, visible = true, fontReady = false;

    function layout() {
      const rect = el.getBoundingClientRect();
      w = Math.round(rect.width); h = Math.round(rect.height);
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.font = FONT;
      cw = ctx!.measureText('M').width || FONT_PX * 0.6;
      const cols = Math.ceil(w / cw), rows = Math.ceil(h / ch);
      grid = new Grid(cols, rows);
      ridges = buildRidges(cols, cw, Math.max(120, h - TAIL));
    }

    function frame(now: number) {
      if (!grid || !ridges || !fontReady) return;
      const { moment: m, look } = live.current;
      const t = (now - t0) / 1000;
      shadeSky(grid, ridges, { cw, ch, t, moment: m, look });
      ctx!.clearRect(0, 0, w, h);
      draw(ctx!, grid, { cw, ch, fontPx: FONT_PX, font: FONT, bg: look.bg, floor: look.floor, reveal: Math.min(1, (now - revealFrom) / REVEAL_MS), t });
    }

    function step(now: number) {
      raf = 0;
      if (!visible || document.hidden) return;
      if (now - last >= 1000 / FPS - 2) { last = now; frame(now); }
      raf = requestAnimationFrame(step);
    }
    const start = () => { if (!raf && fontReady && !reducedMotion()) raf = requestAnimationFrame(step); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    redraw.current = () => { if (!raf) frame(performance.now()); };

    layout();
    const ro = new ResizeObserver(() => { layout(); frame(performance.now()); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(el);
    const onVis = () => { if (document.hidden) stop(); else start(); };
    document.addEventListener('visibilitychange', onVis);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => { if (motion.matches) { stop(); frame(performance.now()); } else start(); };
    motion.addEventListener('change', onMotion);

    // The grid is measured in the mono face, so wait for it before the first frame.
    document.fonts.load(FONT).catch(() => {}).finally(() => {
      fontReady = true;
      layout();
      cv.dataset.ready = '';
      frame(performance.now());
      start();
    });

    return () => {
      stop();
      ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      motion.removeEventListener('change', onMotion);
      redraw.current = () => {};
    };
  }, []);

  return (
    <div ref={wrap} className="sky" aria-hidden="true">
      <canvas ref={canvas} className="sky-canvas" />
    </div>
  );
}
