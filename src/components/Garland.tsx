import { useEffect, useRef } from 'react';
import { Grid, draw, ramp } from '../ascii/grid';
import { garlandLook, type Theme } from '../sky/palette';
import { buildGarland, fruitAt, shadeGarland, type Drop, type Garland as Model, type Wind } from '../sky/garland';

const FONT_PX = 9;
const FONT = `500 ${FONT_PX}px "JetBrains Mono", ui-monospace, monospace`;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The citrus garland at the foot of the page, in characters. Leaves sway as the
 * pointer passes; click an orange and it drops, then grows back. Decorative.
 */
export function Garland({ theme, month }: { theme: Theme; month: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ look: garlandLook(theme), month });
  const rebuild = useRef<() => void>(() => {});

  useEffect(() => {
    live.current = { look: garlandLook(theme), month };
    rebuild.current();
  }, [theme, month]);

  useEffect(() => {
    const el = wrap.current!, cv = canvas.current!;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let grid: Grid | null = null, model: Model | null = null;
    let cw = FONT_PX * 0.6, w = 0, h = 0, fontReady = false, raf = 0, last = 0;
    const ch = FONT_PX;
    const t0 = performance.now();
    let wind: Wind | null = null;
    const drops: Drop[] = [];
    const picked = new Set<number>();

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
      grid = new Grid(Math.ceil(w / cw), Math.ceil(h / ch));
      model = buildGarland(w, h, live.current.month);
      drops.length = 0; picked.clear();
      // Both ends dissolve into the page.
      const stops: [number, number][] = [[0, 0], [w * 0.09, 1], [w * 0.91, 1], [w, 0]];
      fade = x => ramp(stops, x);
      return true;
    }

    function frame(now: number) {
      if (!grid || !model || !fontReady) return;
      const look = live.current.look;
      shadeGarland(grid, model, { cw, ch, t: (now - t0) / 1000, look, wind, picked, drops });
      ctx!.clearRect(0, 0, w, h);
      draw(ctx!, grid, { cw, ch, fontPx: FONT_PX, font: FONT, bg: look.bg, floor: look.floor, fade });
    }

    // Animate only while something is moving; otherwise the garland is a still picture.
    function step(now: number) {
      raf = 0;
      const dt = Math.min(0.1, (now - (last || now)) / 1000);
      last = now;
      if (wind) { wind.energy *= Math.pow(0.15, dt); if (wind.energy < 0.03) wind = null; }
      for (let k = drops.length - 1; k >= 0; k--) {
        const d = drops[k];
        if (d.dy < h + d.fruit.r * 2) { d.vy += 1100 * dt; d.dy += d.vy * dt; }
        else {
          d.regrow += dt / 6; // grows back over a few seconds
          if (d.regrow >= 1) { drops.splice(k, 1); picked.delete(d.fruit.id); }
        }
      }
      frame(now);
      if (wind || drops.length) raf = requestAnimationFrame(step);
    }
    const kick = () => { if (!raf && !reducedMotion()) { last = 0; raf = requestAnimationFrame(step); } };

    const local = (e: MouseEvent) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    let prev = { x: 0, y: 0, t: 0 };
    function onMove(e: PointerEvent) {
      if (!model || reducedMotion()) return;
      const p = local(e), now = performance.now();
      const speed = Math.hypot(e.clientX - prev.x, e.clientY - prev.y) / Math.max(16, now - prev.t);
      prev = { x: e.clientX, y: e.clientY, t: now };
      wind = { x: p.x, y: p.y, energy: Math.min(1, (wind?.energy ?? 0) * 0.85 + speed * 0.4) };
      const f = fruitAt(model, p.x, p.y);
      cv.style.cursor = f && !picked.has(f.id) ? 'pointer' : '';
      kick();
    }
    function onClick(e: MouseEvent) {
      if (!model || reducedMotion()) return;
      const p = local(e);
      const f = fruitAt(model, p.x, p.y);
      if (!f || picked.has(f.id)) return;
      picked.add(f.id);
      drops.push({ fruit: f, dy: 0, vy: -60, regrow: 0 });
      wind = { x: f.x, y: f.y, energy: Math.max(wind?.energy ?? 0, 0.6) };
      kick();
    }

    rebuild.current = () => { layout(true); frame(performance.now()); };
    const ro = new ResizeObserver(() => { if (layout()) frame(performance.now()); });
    ro.observe(el);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('click', onClick);
    let disposed = false;
    document.fonts.load(FONT).catch(() => {}).finally(() => {
      if (disposed) return;
      fontReady = true;
      layout(true);
      frame(performance.now());
      cv.dataset.ready = '';
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('click', onClick);
      rebuild.current = () => {};
    };
  }, []);

  return (
    <div ref={wrap} className="garland" aria-hidden="true">
      <canvas ref={canvas} className="garland-canvas" />
    </div>
  );
}
