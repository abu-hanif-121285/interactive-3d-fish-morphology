import { useEffect, useRef, useState } from 'react';
import type { SimTick } from './FishStage';

interface Props { playing: boolean; speed: number; resetKey: number; durs: number[]; seek?: { t: number; key: number }; onTick?: (t: SimTick) => void }

/** Simulasi 2D: pertukaran gas lawan arus pada lamela insang. */
export default function GillExchange(p: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [counter, setCounter] = useState(true);
  const pr = useRef(p);
  pr.current = p;
  const mode = useRef(counter);
  mode.current = counter;
  const time = useRef(0);
  useEffect(() => { time.current = 0; }, [p.resetKey]);
  const sk = p.seek?.key;
  useEffect(() => { if (pr.current.seek) time.current = pr.current.seek.t; }, [sk]);

  useEffect(() => {
    const c = cv.current!;
    const g = c.getContext('2d')!;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const dots = Array.from({ length: 70 }, (_, i) => ({ x: Math.random(), y: Math.random(), k: i }));
    const cells = Array.from({ length: 16 }, (_, i) => ({ x: i / 16, y: 0.3 + Math.random() * 0.4 }));
    const diff = Array.from({ length: 26 }, () => ({ x: Math.random(), t: Math.random() }));
    const size = () => {
      const r = wrap.current!.getBoundingClientRect();
      const d = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(r.width * d);
      c.height = Math.round(r.height * d);
      g.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(wrap.current!);
    const lerpC = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
    const frame = (now: number) => {
      const q = pr.current;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (q.playing) time.current += dt * q.speed;
      const T = time.current;
      const cc = mode.current;
      const W = c.clientWidth, H = c.clientHeight;
      const Cw = (x: number) => (cc ? 1 - 0.8 * x : 0.5 + 0.5 * Math.exp(-3.2 * x));
      const Cb = (x: number) => (cc ? 0.9 - 0.8 * x : 0.5 - 0.4 * Math.exp(-3.2 * x));
      g.clearRect(0, 0, W, H);
      const padX = Math.max(14, W * 0.05);
      const x0 = padX, x1 = W - padX, top = H * 0.2, mid = H * 0.5, bot = H * 0.8;
      const X = (u: number) => x0 + u * (x1 - x0);
      // saluran air & kapiler darah
      const n = 48;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n;
        g.fillStyle = lerpC([24, 70, 150], [120, 225, 255], Cw(u));
        g.fillRect(X(i / n), top, (x1 - x0) / n + 1, mid - top - 5);
        g.fillStyle = lerpC([86, 60, 180], [255, 62, 84], Cb(u));
        g.fillRect(X(i / n), mid + 5, (x1 - x0) / n + 1, bot - mid - 5);
      }
      g.fillStyle = '#f6d7c8';
      g.fillRect(x0, mid - 5, x1 - x0, 10);
      g.strokeStyle = 'rgba(255,255,255,.75)';
      g.lineWidth = 2;
      g.strokeRect(x0, top, x1 - x0, bot - top);
      // molekul O2 di air
      for (const d of dots) {
        if (q.playing) d.x += dt * q.speed * 0.16;
        if (d.x > 1) { d.x -= 1; d.y = Math.random(); }
        if (d.y > Cw(d.x) * 1.05) continue;
        const yy = top + 8 + ((d.k * 37) % 100) / 100 * (mid - top - 22);
        g.fillStyle = '#fff27a';
        g.beginPath();
        g.arc(X(d.x), yy + Math.sin(T * 3 + d.k) * 2, 3.2, 0, 7);
        g.fill();
      }
      // sel darah
      for (const s of cells) {
        if (q.playing) s.x += dt * q.speed * 0.12 * (cc ? -1 : 1);
        if (s.x < 0) s.x += 1;
        if (s.x > 1) s.x -= 1;
        g.fillStyle = lerpC([120, 90, 220], [255, 120, 130], Cb(s.x));
        g.strokeStyle = 'rgba(40,0,20,.5)';
        g.beginPath();
        g.ellipse(X(s.x), mid + 5 + s.y * (bot - mid - 5), 11, 7, 0, 0, 7);
        g.fill();
        g.stroke();
      }
      // O2 berdifusi menembus membran
      for (const d of diff) {
        if (q.playing) d.t += dt * q.speed * 0.55;
        if (d.t > 1) { d.t = 0; d.x = Math.random(); }
        const gap = Cw(d.x) - Cb(d.x);
        if (gap < 0.03) continue;
        g.globalAlpha = Math.min(1, gap * 8) * (1 - Math.abs(d.t - 0.5) * 1.4);
        g.fillStyle = '#fff27a';
        g.beginPath();
        g.arc(X(d.x), mid - 16 + d.t * 34, 3, 0, 7);
        g.fill();
        g.globalAlpha = 1;
      }
      // panah & keterangan
      const arrow = (y: number, dir: number, label: string, color: string) => {
        g.fillStyle = color;
        g.font = '800 13px Nunito, sans-serif';
        g.textAlign = dir > 0 ? 'left' : 'right';
        const ax = dir > 0 ? x0 + 4 : x1 - 4;
        g.fillText(dir > 0 ? `${label} ➜` : `⬅ ${label}`, ax, y);
      };
      arrow(top - 8, 1, 'AIR mengalir', '#bff2ff');
      arrow(bot + 18, cc ? -1 : 1, 'DARAH mengalir', '#ffc2c8');
      g.font = '800 12px Nunito, sans-serif';
      g.fillStyle = '#fff';
      g.textAlign = 'left';
      g.fillText(`O₂ ${Math.round(Cw(0) * 100)}%`, x0 + 6, top + 16);
      g.fillText(`O₂ ${Math.round(Cb(0) * 100)}%`, x0 + 6, bot - 8);
      g.textAlign = 'right';
      g.fillText(`O₂ ${Math.round(Cw(1) * 100)}%`, x1 - 6, top + 16);
      g.fillText(`O₂ ${Math.round(Cb(1) * 100)}%`, x1 - 6, bot - 8);
      g.textAlign = 'center';
      g.fillStyle = '#5a2a1a';
      g.font = '800 10px Nunito, sans-serif';
      if (W > 420) g.fillText('membran lamela (sangat tipis)', (x0 + x1) / 2, mid + 3.5);
      // laporan tahap
      acc += dt;
      if (acc > 0.1) {
        acc = 0;
        const total = q.durs.reduce((a, b) => a + b, 0) || 1;
        const tt = T % total;
        let st = 0, a = 0;
        for (let i = 0; i < q.durs.length; i++) { if (tt < a + q.durs[i]) { st = i; break; } a += q.durs[i]; }
        q.onTick?.({ stage: st, t: tt, total, gas: 0.5 });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  const out = counter ? 90 : 50;
  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">Diperbesar ±500×</span>
        <div className="ml-auto flex gap-2" role="group" aria-label="Arah aliran darah">
          <button className="btn min-h-[40px] px-3 text-sm" aria-pressed={counter} onClick={() => setCounter(true)}>Lawan arus (nyata)</button>
          <button className="btn min-h-[40px] px-3 text-sm" aria-pressed={!counter} onClick={() => setCounter(false)}>Searah (perbandingan)</button>
        </div>
      </div>
      <div ref={wrap} className="min-h-[240px] flex-1 overflow-hidden rounded-2xl border border-aqua/40 bg-abyss/60">
        <canvas ref={cv} className="block h-full w-full" role="img" aria-label="Animasi air dan darah mengalir di lamela insang dengan molekul oksigen berpindah dari air ke darah" />
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="glass-soft p-2">
          <p className="text-foam/80">Oksigen yang diserap darah</p>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-abyss"><div className="h-full rounded-full bg-gradient-to-r from-sun to-coral transition-all duration-700" style={{ width: `${out}%` }} /></div>
          <p className="mt-0.5 text-lg font-extrabold">{counter ? '±80–90%' : '±50%'}</p>
        </div>
        <div className="glass-soft p-2 leading-snug text-foam">
          {counter
            ? 'Selisih kadar O₂ antara air dan darah terjaga di sepanjang lamela, sehingga difusi tidak pernah berhenti.'
            : 'Kadar O₂ air dan darah cepat menjadi sama. Setelah seimbang, tidak ada lagi oksigen yang berpindah.'}
        </div>
      </div>
    </div>
  );
}
