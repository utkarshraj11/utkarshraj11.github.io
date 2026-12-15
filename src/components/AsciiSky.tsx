import { useEffect, useRef } from 'react';
import { Grid, draw, ramp } from '../ascii/grid';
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
    // Hold the picture still while the page scrolls: redrawing a canvas mid-scroll
    // is what flickers on phones, and nobody watches the clouds drift meanwhile.
    let scrolling = false, settle = 0;
    const onScroll = () => {
      scrolling = true;
      clearTimeout(settle);
      settle = window.setTimeout(() => { scrolling = false; }, 180);
    };
    let fade: (x: number, y: number) => number = () => 1;

    /** Size the canvas to the box. False when nothing changed, so the canvas is not cleared for nothing. */
    function layout(force = false) {
      const rect = el.getBoundingClientRect();
      const nw = Math.round(rect.width), nh = Math.round(rect.height);
      if (!nw || !nh || (!force && grid && nw === w && nh === h)) return false;
      w = nw; h = nh;
      // Full device resolution: a bitmap scaled up to a 3x phone screen shimmers
      // under the finger as the page scrolls, worst on thin glyphs like the stars.
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.font = FONT;
      cw = ctx!.measureText('M').width || FONT_PX * 0.6;
      const cols = Math.ceil(w / cw), rows = Math.ceil(h / ch);
      grid = new Grid(cols, rows);
      const band = Math.max(120, h - TAIL);
      ridges = buildRidges(cols, cw, band);
      // The tail fades out behind the masthead.
      const stops: [number, number][] = [[band - 70, 1], [band + 20, 0.16], [band + 90, 0.06], [h, 0]];
      fade = (_x, y) => ramp(stops, y);
      return true;
    }

    function frame(now: number) {
      if (!grid || !ridges || !fontReady) return;
      const { moment: m, look } = live.current;
      const t = (now - t0) / 1000;
      shadeSky(grid, ridges, { cw, ch, t, moment: m, look });
      ctx!.clearRect(0, 0, w, h);
      draw(ctx!, grid, { cw, ch, fontPx: FONT_PX, font: FONT, bg: look.bg, floor: look.floor, reveal: Math.min(1, (now - revealFrom) / REVEAL_MS), t, fade });
    }

    function step(now: number) {
      raf = 0;
      if (!visible || document.hidden) return;
      if (!scrolling && now - last >= 1000 / FPS - 2) { last = now; frame(now); }
      raf = requestAnimationFrame(step);
    }
    const start = () => { if (!raf && fontReady && !reducedMotion()) raf = requestAnimationFrame(step); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    redraw.current = () => { if (!raf) frame(performance.now()); };

    layout();
    const ro = new ResizeObserver(() => { if (layout()) frame(performance.now()); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(el);
    const onVis = () => { if (document.hidden) stop(); else start(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('scroll', onScroll, { passive: true });
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => { if (motion.matches) { stop(); frame(performance.now()); } else start(); };
    motion.addEventListener('change', onMotion);

    // The grid is measured in the mono face, so wait for it before the first frame.
    let disposed = false;
    document.fonts.load(FONT).catch(() => {}).finally(() => {
      if (disposed) return; // unmounted while the font loaded: starting now would leak a loop
      fontReady = true;
      layout(true); // re-measure the cell in the loaded face
      cv.dataset.ready = '';
      frame(performance.now());
      start();
    });

    return () => {
      disposed = true;
      stop();
      ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('scroll', onScroll);
      clearTimeout(settle);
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
