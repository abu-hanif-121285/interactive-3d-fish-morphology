import * as THREE from 'three';

/** Spesifikasi kulit ikan untuk tekstur prosedural (tanpa aset eksternal). */
export interface SkinSpec {
  /** gradasi dari perut (0) → sisi tubuh (0.5) → punggung (1) */
  stops: [number, string][];
  /** ukuran sisik dalam piksel (0 = tanpa sisik yang terlihat) */
  scale: number;
  scaleDark: number;
  head: string;
  pattern?: 'bands' | 'bars' | 'spots' | 'mottle';
  patternColor?: string;
  /** rasio regangan tekstur keliling tubuh terhadap panjang tubuh */
  aspect?: number;
  rough: number;
  metal: number;
  bump: number;
}

const W = 1024;
const HH = 256;

function mk(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rgba(hex: string, a: number) {
  const c = new THREE.Color(hex);
  return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
}

const cache = new Map<string, THREE.Texture>();

function compose(half: HTMLCanvasElement, srgb: boolean) {
  const c = mk(W, HH * 2);
  const g = c.getContext('2d')!;
  // v 0.5..1 (sisi -z): baris atas kanvas
  g.drawImage(half, 0, 0);
  // v 0..0.5 (sisi +z): cermin
  g.save();
  g.translate(0, HH * 2);
  g.scale(1, -1);
  g.drawImage(half, 0, 0);
  g.restore();
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function skinTextures(key: string, skin: SkinSpec, headS: number) {
  const k1 = 'skin:' + key;
  const k2 = 'bump:' + key;
  if (cache.has(k1)) return { map: cache.get(k1)!, bump: cache.get(k2)! };
  const R = rng(key.length * 977 + key.charCodeAt(0) * 31);
  const col = mk(W, HH);
  const bmp = mk(W, HH);
  const g = col.getContext('2d')!;
  const b = bmp.getContext('2d')!;
  const aspect = skin.aspect ?? 1.6;

  const grad = g.createLinearGradient(0, 0, 0, HH);
  skin.stops.forEach(([p, c]) => grad.addColorStop(p, c));
  g.fillStyle = grad;
  g.fillRect(0, 0, W, HH);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, W, HH);

  // ---- pola khas spesies
  const pc = skin.patternColor ?? '#000000';
  if (skin.pattern === 'bars') {
    for (let i = 0; i < 8; i++) {
      const x = (0.29 + i * 0.085) * W;
      const gr = g.createLinearGradient(x - 20, 0, x + 20, 0);
      gr.addColorStop(0, rgba(pc, 0));
      gr.addColorStop(0.5, rgba(pc, 0.3));
      gr.addColorStop(1, rgba(pc, 0));
      g.fillStyle = gr;
      g.fillRect(x - 20, HH * 0.3, 40, HH * 0.7);
    }
  } else if (skin.pattern === 'bands') {
    const bands: [number, number, number][] = [
      [0.2, 0.05, -0.012],
      [0.53, 0.075, -0.05],
      [0.9, 0.05, 0.0],
    ];
    for (const pass of [0, 1]) {
      for (const [s, w, bulge] of bands) {
        const pad = pass === 0 ? 9 : 0;
        const x0 = (s - w / 2) * W - pad;
        const x1 = (s + w / 2) * W + pad;
        const bx = bulge * W;
        g.fillStyle = pass === 0 ? '#16110d' : '#fbfbf6';
        g.beginPath();
        g.moveTo(x0, 0);
        g.quadraticCurveTo(x0 + bx * 2, HH * 0.5, x0, HH);
        g.lineTo(x1, HH);
        g.quadraticCurveTo(x1 + bx * 0.6, HH * 0.5, x1, 0);
        g.closePath();
        g.fill();
      }
    }
  } else if (skin.pattern === 'spots') {
    for (let i = 0; i < 90; i++) {
      const x = (0.06 + R() * 0.5) * W;
      const y = HH * (0.56 + R() * 0.44);
      const r = 7 + R() * 9;
      g.fillStyle = rgba('#0c2a66', 0.55);
      g.beginPath();
      g.ellipse(x, y, r * 1.25, (r * 1.25) / aspect, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = rgba(pc, 0.95);
      g.beginPath();
      g.ellipse(x, y, r, r / aspect, 0, 0, Math.PI * 2);
      g.fill();
    }
    // garis biru di ekor
    g.fillStyle = rgba(pc, 0.9);
    g.fillRect(0.58 * W, HH * 0.8, 0.4 * W, HH * 0.06);
  } else if (skin.pattern === 'mottle') {
    for (let i = 0; i < 170; i++) {
      const x = R() * W;
      const y = HH * (0.25 + R() * 0.75);
      const r = 8 + R() * 26;
      g.fillStyle = rgba(R() > 0.35 ? pc : '#9a917c', 0.08 + R() * 0.14);
      g.beginPath();
      g.ellipse(x, y, r, r / aspect, R() * 3, 0, Math.PI * 2);
      g.fill();
    }
  }

  // ---- sisik
  if (skin.scale > 0) {
    const sx = skin.scale;
    const sy = skin.scale / aspect;
    const xs = headS * W * 0.93;
    let row = 0;
    for (let y = 0; y <= HH + sy; y += sy * 0.5, row++) {
      const off = row % 2 ? sx / 2 : 0;
      const belly = Math.min(1, 0.35 + y / (HH * 0.22));
      for (let x = xs + off; x < W + sx; x += sx) {
        const fade = Math.min(1, (x - xs) / (sx * 2.5)) * belly;
        const jit = 0.75 + R() * 0.5;
        // warna: kilau tengah + tepi gelap
        g.fillStyle = `rgba(255,255,255,${0.07 * fade * jit})`;
        g.beginPath();
        g.ellipse(x - sx * 0.15, y, sx * 0.42, sy * 0.4, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = `rgba(20,14,6,${skin.scaleDark * fade * jit})`;
        g.lineWidth = Math.max(1.2, sx * 0.07);
        g.beginPath();
        g.ellipse(x, y, sx * 0.6, sy * 0.5, 0, -Math.PI / 2, Math.PI / 2);
        g.stroke();
        g.strokeStyle = `rgba(255,255,255,${0.22 * fade * jit})`;
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(x - sx * 0.1, y, sx * 0.6, sy * 0.5, 0, -Math.PI / 2.6, Math.PI / 2.6);
        g.stroke();
        // bump: menanjak ke tepi belakang lalu turun tajam
        const bg = b.createLinearGradient(x - sx * 0.4, 0, x + sx * 0.6, 0);
        bg.addColorStop(0, `rgba(96,96,96,${fade})`);
        bg.addColorStop(1, `rgba(215,215,215,${fade})`);
        b.fillStyle = bg;
        b.beginPath();
        b.ellipse(x, y, sx * 0.6, sy * 0.5, 0, -Math.PI / 2, Math.PI / 2);
        b.lineTo(x - sx * 0.4, y + sy * 0.5);
        b.lineTo(x - sx * 0.4, y - sy * 0.5);
        b.closePath();
        b.fill();
        b.strokeStyle = `rgba(40,40,40,${fade})`;
        b.lineWidth = 1.5;
        b.beginPath();
        b.ellipse(x, y, sx * 0.6, sy * 0.5, 0, -Math.PI / 2, Math.PI / 2);
        b.stroke();
      }
    }
  }

  // ---- kepala halus
  const hA = skin.scale > 0 && skin.pattern !== 'bands' ? 1 : 0;
  const hg = g.createLinearGradient(0, 0, headS * W * 1.04, 0);
  hg.addColorStop(0, rgba(skin.head, 0.75 * hA));
  hg.addColorStop(0.8, rgba(skin.head, 0.55 * hA));
  hg.addColorStop(1, rgba(skin.head, 0));
  g.fillStyle = hg;
  g.fillRect(0, HH * 0.18, headS * W * 1.04, HH * 0.82);
  if (hA) {
    // detail kepala: tepi praoperkulum dan bayangan pipi
    g.strokeStyle = 'rgba(10,12,14,0.22)';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(headS * W * 0.4, HH * 0.5, headS * W * 0.2, HH * 0.24, 0, -1.15, 1.15);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.16)';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(headS * W * 0.4 - 4, HH * 0.5, headS * W * 0.2, HH * 0.24, 0, -1.1, 1.1);
    g.stroke();
    const tg = g.createLinearGradient(0, HH * 0.7, 0, HH);
    tg.addColorStop(0, 'rgba(0,0,0,0)');
    tg.addColorStop(1, 'rgba(0,0,0,0.3)');
    g.fillStyle = tg;
    g.fillRect(0, HH * 0.7, headS * W, HH * 0.3);
  }

  // ---- bintik halus alami
  for (let i = 0; i < 5200; i++) {
    const x = R() * W;
    const y = R() * HH;
    const d = R();
    g.fillStyle = d > 0.5 ? `rgba(255,255,255,${0.05 * R()})` : `rgba(0,0,0,${0.07 * R()})`;
    g.fillRect(x, y, 1.5 + R() * 2, 1 + R());
    if (i % 3 === 0) {
      b.fillStyle = d > 0.5 ? 'rgba(170,170,170,0.25)' : 'rgba(90,90,90,0.25)';
      b.fillRect(x, y, 2, 1.5);
    }
  }

  // ---- gurat sisi (titik-titik pori)
  for (let x = headS * W; x < W; x += 7) {
    g.fillStyle = 'rgba(15,10,5,0.4)';
    g.fillRect(x, HH * 0.58 - 1, 3.5, 2);
  }

  const map = compose(col, true);
  const bump = compose(bmp, false);
  cache.set(k1, map);
  cache.set(k2, bump);
  return { map, bump };
}

export interface FinColors {
  base: string;
  tip: string;
  ray: string;
  edge?: string;
  alpha: number;
}

/** Tekstur sirip: jari-jari sirip + selaput tembus cahaya. */
export function finTexture(c: FinColors, rays = 16): THREE.Texture {
  const key = `fin:${c.base}${c.tip}${c.ray}${c.edge}${c.alpha}${rays}`;
  if (cache.has(key)) return cache.get(key)!;
  const cv = mk(256, 128);
  const g = cv.getContext('2d')!;
  const gr = g.createLinearGradient(0, 128, 0, 0);
  gr.addColorStop(0, rgba(c.base, Math.min(1, c.alpha + 0.2)));
  gr.addColorStop(0.55, rgba(c.base, c.alpha));
  gr.addColorStop(0.85, rgba(c.tip, c.alpha));
  gr.addColorStop(1, rgba(c.tip, c.alpha));
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 128);
  for (let i = 0; i <= rays; i++) {
    const x = (i / rays) * 256;
    g.strokeStyle = rgba(c.ray, 0.75);
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(x, 128);
    g.lineTo(x, 0);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.14)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x + 2.5, 128);
    g.lineTo(x + 2.5, 0);
    g.stroke();
  }
  if (c.edge) {
    const eg = g.createLinearGradient(0, 0, 0, 13);
    eg.addColorStop(0, rgba(c.edge, 0.95));
    eg.addColorStop(1, rgba(c.edge, 0));
    g.fillStyle = eg;
    g.fillRect(0, 0, 256, 13);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, t);
  return t;
}

/** Dinding dalam rongga tubuh: otot bersegmen (miomer). */
export function fleshTexture(): THREE.Texture {
  const key = 'flesh';
  if (cache.has(key)) return cache.get(key)!;
  const cv = mk(512, 64);
  const g = cv.getContext('2d')!;
  g.fillStyle = '#b9575a';
  g.fillRect(0, 0, 512, 64);
  for (let i = 0; i < 46; i++) {
    const x = (i / 46) * 512;
    const gr = g.createLinearGradient(x, 0, x + 11, 0);
    gr.addColorStop(0, 'rgba(120,34,40,0.55)');
    gr.addColorStop(0.5, 'rgba(240,160,150,0.25)');
    gr.addColorStop(1, 'rgba(120,34,40,0)');
    g.fillStyle = gr;
    g.fillRect(x, 0, 11, 64);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, t);
  return t;
}
