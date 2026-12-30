import * as THREE from 'three';
import type { Morph } from '../data/species';
import type { Body } from './fish';
import { blobGeo, gridGeo, tubeGeo, type FlexUniforms } from './geo';
import { finTexture } from './textures';

export interface PutOpt { rough?: number; map?: THREE.Texture; double?: boolean; amp?: number; freq?: number; boost?: number }
export type Put = (geo: THREE.BufferGeometry, color: string, parts: string[], layer: string, opt?: PutOpt) => FlexUniforms;

export interface OrganResult {
  anchors: Record<string, THREE.Vector3>;
  paths: { food: THREE.Vector3[]; water: THREE.Vector3[]; blood: THREE.Vector3[]; marks: { gillIn: number; gillOut: number; tail: number } };
  bladder: FlexUniforms | null;
}

/** Membangun organ dalam berdasarkan koordinat tubuh ternormalisasi sehingga cocok untuk semua spesies. */
export function buildOrgans(body: Body, m: Morph, put: Put, mouth: THREE.Vector3): OrganResult {
  const P = body.point;
  const S = body.size;
  const hs = m.headS;
  const fy = body.flat ? 0.5 : 1;
  const Wd = (s: number) => (body.flat ? S(s) * 0.4 : body.hw(s));
  const blob = (s: number, a: number, b: number, rx: number, ry: number, rz: number, rot = 0, rf = 0) =>
    blobGeo(P(s, a, b), rx * S(s), ry * S(s) * fy, rz * Wd(s), rot, rf);
  const line = (arr: [number, number, number][]) => arr.map(([s, a, b]) => P(s, a, b));
  const Sm = S(hs + 0.15);
  const DIG = ['sistem-pencernaan'];
  const CIRC = ['sistem-peredaran-darah'];

  // ── Otak & sumsum tulang belakang
  put(blob(hs * 0.56, 0.79, 0, 0.044, 0.04, 0.34), '#f0b9a8', ['otak'], 'saraf');
  put(blob(hs * 0.68, 0.8, 0, 0.064, 0.056, 0.46), '#eebfae', ['otak'], 'saraf');
  put(blob(hs * 0.8, 0.79, 0, 0.052, 0.05, 0.38), '#f3cdbd', ['otak'], 'saraf');
  put(tubeGeo(line([[hs * 0.84, 0.78, 0], [hs * 1.1, 0.72, 0], [0.5, 0.7, 0], [0.75, 0.68, 0], [0.96, 0.62, 0]]), (t) => Sm * 0.009 * (1 - 0.6 * t), 50, 6), '#f3cdbd', ['sumsum'], 'saraf');

  // ── Tulang belakang
  put(tubeGeo(line([[hs * 0.92, 0.7, 0], [hs + 0.1, 0.665, 0], [0.5, 0.66, 0], [0.75, 0.64, 0], [0.985, 0.55, 0]]), (t) => Sm * 0.016 * (1 - 0.5 * t) * (1 + 0.28 * Math.sin(t * 170)), 140, 7), '#f1ebdd', ['rangka'], 'rangka', { rough: 0.6 });

  // ── Insang: 4 lengkung dengan filamen
  const gillTex = finTexture({ base: '#a80f26', tip: '#ff5b6b', ray: '#63061a', alpha: 1 }, 42);
  const Rx = 0.035 * m.L;
  for (let i = 0; i < 4; i++) {
    const s0 = hs - 0.078 + i * 0.016;
    const bz = 0.62 - i * 0.14;
    const arch = (a: number, b: number, p: THREE.Vector3) => {
      const ang = (a - 0.5) * 2.2;
      p.copy(P(s0, 0.42 + Math.sin(ang) * (0.2 + b * 0.035), bz));
      p.x += Math.cos(ang) * (Rx + b * 0.034 * m.L) - Rx;
    };
    put(gridGeo(26, 3, (a, b, p, f) => { arch(a, b, p); f.set(0, 0, 0.004 * m.L * b, a * 7 + i); }), '#ffffff', ['insang'], 'napas', { map: gillTex, double: true, rough: 0.45, freq: 2.2, boost: 3 });
    const bar: THREE.Vector3[] = [];
    for (let k = 0; k <= 8; k++) { const p = new THREE.Vector3(); arch(k / 8, 0, p); bar.push(p); }
    put(tubeGeo(bar, () => Sm * 0.011, 20, 6), '#f4dccf', ['insang'], 'napas');
  }

  // ── Jantung (berdenyut)
  put(blob(hs + 0.035, 0.125, 0.05, 0.062, 0.064, 0.4, 0.3, 0.16), '#b01228', ['jantung', ...CIRC], 'darah', { freq: 6.5, boost: 1.8 });
  put(blob(hs + 0.052, 0.215, 0.05, 0.05, 0.044, 0.32, 0, 0.2), '#7d0f22', ['jantung', ...CIRC], 'darah', { freq: 6.5, boost: 1.8 });
  put(blob(hs + 0.012, 0.18, 0.05, 0.034, 0.032, 0.24, 0, 0.1), '#e45a6e', ['jantung', ...CIRC], 'darah', { freq: 6.5, boost: 1.8 });

  // ── Pembuluh darah
  const vAorta: [number, number, number][] = [[hs + 0.012, 0.17, 0.05], [hs - 0.02, 0.2, 0.1], [hs - 0.05, 0.24, 0.2]];
  const dAorta: [number, number, number][] = [[hs - 0.05, 0.6, 0.15], [hs + 0.02, 0.638, 0], [0.4, 0.638, 0], [0.6, 0.636, 0], [0.8, 0.615, 0], [0.95, 0.575, 0]];
  const vein: [number, number, number][] = [[0.95, 0.5, 0], [0.75, 0.535, 0], [0.6, 0.565, -0.25], [0.4, 0.575, -0.25], [hs + 0.08, 0.5, -0.15], [hs + 0.066, 0.3, 0], [hs + 0.055, 0.22, 0.05]];
  put(tubeGeo(line(vAorta), () => Sm * 0.013, 16, 7), '#5b4bc4', CIRC, 'darah');
  put(tubeGeo(line(dAorta), (t) => Sm * 0.011 * (1 - 0.4 * t), 60, 7), '#e02433', CIRC, 'darah');
  put(tubeGeo(line(vein), (t) => Sm * 0.012 * (0.6 + 0.4 * t), 60, 7), '#3b62d9', CIRC, 'darah');

  // ── Hati
  put(blob(hs + 0.08, 0.3, 0.3, 0.1, 0.13, 0.6, 0.3), '#8a3324', ['hati', ...DIG], 'cerna');
  put(blob(hs + 0.125, 0.24, 0.25, 0.095, 0.085, 0.55, -0.2), '#96392a', ['hati', ...DIG], 'cerna');
  if (m.cartilage) {
    put(blob(hs + 0.19, 0.5, 0.2, 0.12, 0.07, 0.55, -0.05), '#8a3324', ['hati', ...DIG], 'cerna');
    put(blob(hs + 0.3, 0.49, 0.15, 0.1, 0.055, 0.45, -0.08), '#96392a', ['hati', ...DIG], 'cerna');
  }

  // ── Saluran pencernaan
  const eso: [number, number, number][] = [[hs - 0.03, 0.47, 0], [hs + 0.03, 0.45, 0], [hs + 0.08, 0.4, 0.05]];
  const sto: [number, number, number][] = [[hs + 0.08, 0.4, 0.05], [hs + 0.14, 0.375, 0.08], [hs + 0.2, 0.34, 0.1], [hs + 0.22, 0.29, 0.1], [hs + 0.19, 0.26, 0.1]];
  const gut: [number, number, number][] = m.cartilage
    ? [[hs + 0.19, 0.26, 0.1], [hs + 0.25, 0.2, 0.1], [hs + 0.33, 0.17, 0.05], [hs + 0.41, 0.05, 0]]
    : [[hs + 0.19, 0.26, 0.1], [hs + 0.14, 0.19, 0.2], [hs + 0.19, 0.12, 0.2], [hs + 0.26, 0.16, 0.15], [hs + 0.25, 0.26, 0.15], [hs + 0.31, 0.275, 0.1], [hs + 0.35, 0.19, 0.1], [hs + 0.31, 0.11, 0.05], [hs + 0.38, 0.085, 0], [hs + 0.41, 0.035, 0]];
  put(tubeGeo(line(eso), () => Sm * 0.022, 14, 8), '#e9a9a2', DIG, 'cerna');
  put(tubeGeo(line(sto), (t) => Sm * (0.026 + 0.058 * Math.pow(Math.sin(Math.PI * t), 0.8)), 36, 12), '#f0b45f', ['lambung', ...DIG], 'cerna');
  put(
    tubeGeo(line(gut), m.cartilage ? (t) => Sm * (0.012 + 0.036 * Math.pow(Math.sin(Math.PI * t), 0.5)) * (1 + 0.16 * Math.sin(t * 46)) : () => Sm * 0.029, m.cartilage ? 80 : 110, 9),
    '#f39c9c', ['usus', ...DIG], 'cerna'
  );

  // ── Gonad
  put(tubeGeo(line([[hs + 0.2, 0.4, 0.45], [hs + 0.28, 0.405, 0.45], [hs + 0.375, 0.375, 0.4]]), (t) => Sm * 0.048 * Math.pow(Math.sin(Math.PI * t), 0.55), 24, 10), '#f6c54a', ['gonad'], 'repro', { rough: 0.5 });

  // ── Gelembung renang
  let bladder: FlexUniforms | null = null;
  if (!m.cartilage) {
    bladder = put(
      tubeGeo(line([[hs + 0.09, 0.525, 0], [hs + 0.2, 0.53, 0], [hs + 0.3, 0.53, 0], [hs + 0.385, 0.515, 0]]), (t) => Sm * 0.07 * Math.pow(Math.sin(Math.PI * t), 0.55) * (1 - 0.3 * Math.exp(-Math.pow((t - 0.42) / 0.07, 2))), 44, 14, undefined, 1),
      '#eef0fb', ['gelembung-renang'], 'apung', { rough: 0.12, amp: 0.025, freq: 1.6, boost: 5 }
    );
  }

  // ── Ginjal
  put(tubeGeo(line([[hs + 0.04, 0.6, 0.1], [hs + 0.15, 0.612, 0.05], [hs + 0.28, 0.612, 0.05], [hs + 0.39, 0.6, 0]]), (t) => Sm * (0.03 - 0.012 * t) * Math.pow(Math.sin(Math.PI * t), 0.3), 40, 8), '#6b1f2c', ['ginjal'], 'repro');

  const anchors: Record<string, THREE.Vector3> = {
    otak: P(hs * 0.68, 0.8, 0.45),
    insang: P(hs - 0.05, 0.44, 0.7).add(new THREE.Vector3(0.02 * m.L, 0, 0)),
    jantung: P(hs + 0.035, 0.12, 0.4),
    hati: P(hs + 0.08, 0.3, 0.75),
    lambung: P(hs + 0.17, 0.39, 0.5),
    usus: P(hs + 0.26, 0.16, 0.4),
    ginjal: P(hs + 0.3, 0.612, 0.25),
    'gelembung-renang': P(hs + 0.24, 0.53, 0.55),
    gonad: P(hs + 0.31, 0.4, 0.75),
    'sistem-pencernaan': P(hs + 0.375, 0.09, 0.2),
    'sistem-peredaran-darah': P(hs + 0.2, 0.638, 0.15),
  };

  const out = body.surf(hs + 0.015, body.flat ? 0.4 : 0.24).clone();
  const water = [
    mouth.clone().add(new THREE.Vector3(-0.26 * m.L, 0, 0)), mouth.clone(), P(hs * 0.5, 0.47, 0), P(hs - 0.07, 0.43, 0.3), P(hs - 0.03, 0.41, 0.7),
    out.clone().multiplyScalar(1).add(new THREE.Vector3(0, 0, body.flat ? 0 : 0.03 * m.L)), P(hs + 0.13, 0.43, body.flat ? 0.6 : 1.5), P(hs + 0.3, 0.46, body.flat ? 0.8 : 1.9),
  ];
  const anus = P(hs + 0.41, 0.035, 0);
  const food = [
    mouth.clone().add(new THREE.Vector3(-0.2 * m.L, 0.03 * m.L, 0)), mouth.clone(), P(hs * 0.5, 0.47, 0), ...line(eso), ...line(sto).slice(1), ...line(gut).slice(1),
    anus.clone().add(new THREE.Vector3(0.05 * m.L, -0.07 * m.L, 0)),
  ];
  const bloodPts: [number, number, number][] = [[hs + 0.035, 0.12, 0.05], ...vAorta, [hs - 0.035, 0.42, 0.32], ...dAorta, [0.975, 0.54, 0], ...vein];
  const blood = line(bloodPts);
  const cum: number[] = [0];
  for (let i = 1; i <= blood.length; i++) cum.push(cum[i - 1] + blood[i - 1].distanceTo(blood[i % blood.length]));
  const total = cum[cum.length - 1];
  const marks = { gillIn: cum[3] / total, gillOut: cum[5] / total, tail: cum[11] / total };

  return { anchors, paths: { food, water, blood, marks }, bladder };
}
