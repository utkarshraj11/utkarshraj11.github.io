import { useEffect, useRef } from 'react';
import { palette, type Palette, type Theme } from '../sky/palette';
import { buildWorld, fruitKey, makeGrid, nearestFruit, renderFrame, treeAt, type Drop, type Grid, type Wind, type World } from '../sky/scene';
import type { SkyMoment } from '../sky/sun';

const FPS = 15;
const REVEAL_MS = 1300;
const FONT = '"JetBrains Mono", ui-monospace, monospace';
let revealed = false; // the field resolves from noise once per visit, not on every route change

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The character field at the top of every page: Riverside's sky as it is right
 * now over a small orange grove. Decorative (aria-hidden); the caption beside it
 * carries the same information as text.
 *
 * Pointer: moving across the grove rustles the leaves; clicking a tree drops an orange.
 */
export function AsciiSky({ theme, moment }: { theme: Theme; moment: SkyMoment }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  // Latest props, read by the render loop without restarting it.
  const live = useRef({ theme, moment, pal: palette(theme, moment) as Palette });
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    live.current = { theme, moment, pal: palette(theme, moment) };
    redraw.current();
  }, [theme, moment]);

  useEffect(() => {
    const el = wrap.current!, cv = canvas.current!;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let world: World | null = null;
    let grid: Grid = makeGrid(0);
    let cw = 7.2, lh = 14, fontPx = 12, y0 = 0, w = 0, h = 0;
    let wind: Wind | null = null;
    const drops: Drop[] = [];
    const picked = new Set<number>();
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
      fontPx = w < 640 ? 11 : 12;
      lh = Math.round(fontPx * 1.2);
      ctx!.font = `${fontPx}px ${FONT}`;
      cw = ctx!.measureText('M').width || fontPx * 0.6;
      const cols = Math.ceil(w / cw), rows = Math.floor(h / lh);
      y0 = h - rows * lh; // land sits on the bottom edge
      world = buildWorld(cols, rows);
      grid = makeGrid(cols * rows);
    }

    function draw(now: number) {
      if (!world || !fontReady) return;
      const { pal, moment: m } = live.current;
      const t = (now - t0) / 1000;
      const reveal = Math.min(1, (now - revealFrom) / REVEAL_MS);
      renderFrame(world, grid, { t, reveal, moment: m, wind, drops, picked });

      ctx!.clearRect(0, 0, w, h);
      // Sky wash: zenith colour down to the horizon, then fading out through the hills and grove.
      const horizonY = y0 + world.horizon * lh;
      const g = ctx!.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, pal.skyTop);
      // The horizon is the brightest part of a day sky: hold it through the ridge, then let the land sit on the page.
      g.addColorStop(Math.min(0.85, horizonY / h), pal.skyLow);
      g.addColorStop(Math.min(0.95, (horizonY + lh * 3) / h), pal.skyLow);
      g.addColorStop(1, pal.skyClear);
      ctx!.globalAlpha = pal.skyAlpha * Math.min(1, Math.max(0, reveal * 1.6));
      ctx!.fillStyle = g;
      ctx!.fillRect(0, 0, w, h);
      ctx!.globalAlpha = 1;

      ctx!.font = `${fontPx}px ${FONT}`;
      ctx!.textBaseline = 'top';
      const { cols, rows } = world;
      let colour = -1;
      for (let r = 0; r < rows; r++) {
        const y = y0 + r * lh + (lh - fontPx) / 2;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c, ch = grid.chars[i];
          if (ch === ' ') continue;
          if (grid.colors[i] !== colour) { colour = grid.colors[i]; ctx!.fillStyle = pal.colors[colour]; }
          ctx!.fillText(ch, c * cw, y);
        }
      }
    }

    function step(now: number) {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = (now - last) / 1000;
      if (dt >= 1 / FPS - 0.002) {
        last = now;
        physics(Math.min(dt, 0.1));
        draw(now);
      }
      raf = requestAnimationFrame(step);
    }

    function physics(dt: number) {
      if (!world) return;
      if (wind) { wind.energy *= Math.pow(0.12, dt); if (wind.energy < 0.02) wind = null; }
      const ground = world.rows - 1;
      for (let k = drops.length - 1; k >= 0; k--) {
        const d = drops[k];
        if (d.resting > 0) {
          d.resting += dt;
          if (d.resting > 9) { drops.splice(k, 1); picked.delete(d.key); } // it grows back
          continue;
        }
        d.vy += 40 * dt;
        d.y += d.vy * dt;
        if (d.y >= ground) {
          d.y = ground;
          if (d.vy > 9) { d.vy = -d.vy * 0.32; d.x += d.x % 2 ? 1 : -1; } // one small bounce
          else d.resting = 0.001;
        }
      }
    }

    const start = () => { if (!raf && !reducedMotion()) { last = 0; raf = requestAnimationFrame(step); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    redraw.current = () => { if (reducedMotion() || !raf) draw(performance.now()); };

    const cellAt = (e: PointerEvent | MouseEvent) => {
      const rect = cv.getBoundingClientRect();
      return { c: (e.clientX - rect.left) / cw, r: (e.clientY - rect.top - y0) / lh };
    };
    let lastMove = { x: 0, y: 0, t: 0 };
    function onMove(e: PointerEvent) {
      if (!world || reducedMotion()) return;
      const { c, r } = cellAt(e);
      const now = performance.now();
      const speed = Math.hypot(e.clientX - lastMove.x, e.clientY - lastMove.y) / Math.max(16, now - lastMove.t);
      lastMove = { x: e.clientX, y: e.clientY, t: now };
      wind = { x: c, y: r, energy: Math.min(1, (wind?.energy ?? 0) * 0.85 + speed * 0.35) };
      const tr = treeAt(world, c, r);
      cv.style.cursor = tr && nearestFruit(world, tr, c, r, live.current.moment.month, picked) ? 'pointer' : '';
      start();
    }
    function onClick(e: MouseEvent) {
      if (!world || reducedMotion()) return;
      const { c, r } = cellAt(e);
      const tr = treeAt(world, c, r);
      if (!tr) return;
      const f = nearestFruit(world, tr, c, r, live.current.moment.month, picked);
      if (!f || drops.length > 24) return;
      picked.add(fruitKey(f.c, f.r));
      drops.push({ x: f.c, y: f.r, vy: 0, resting: 0, key: fruitKey(f.c, f.r) });
      wind = { x: f.c, y: f.r, energy: Math.max(wind?.energy ?? 0, 0.5) };
      start();
    }

    layout();
    const ro = new ResizeObserver(() => { layout(); draw(performance.now()); });
    ro.observe(el);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); else stop(); });
    io.observe(el);
    const onVis = () => { if (document.hidden) stop(); else start(); };
    document.addEventListener('visibilitychange', onVis);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => { if (motion.matches) { stop(); draw(performance.now()); } else start(); };
    motion.addEventListener('change', onMotion);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('click', onClick);

    // The grid is measured in the mono face, so wait for it before the first frame.
    document.fonts.load(`${fontPx}px ${FONT}`).catch(() => {}).finally(() => {
      fontReady = true;
      layout();
      cv.dataset.ready = '';
      draw(performance.now());
      start();
    });

    return () => {
      stop();
      ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      motion.removeEventListener('change', onMotion);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('click', onClick);
      redraw.current = () => {};
    };
  }, []);

  return (
    <div ref={wrap} className="sky" aria-hidden="true">
      <canvas ref={canvas} className="sky-canvas" />
    </div>
  );
}
