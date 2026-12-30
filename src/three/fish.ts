import * as THREE from 'three';
import type { FinSpec, Morph, PairedSpec, Prof, Species } from '../data/species';
import { blobGeo, gridGeo, patchMaterial, tubeGeo, type CutUniforms, type FishUniforms, type FlexUniforms } from './geo';
import { buildOrgans, type OrganResult, type PutOpt } from './organs';
import { finTexture, fleshTexture, skinTextures, type FinColors } from './textures';

export interface Body {
  L: number; x0: number; flat: boolean;
  cy(s: number): number; top(s: number): number; bot(s: number): number; hw(s: number): number;
  surf(s: number, v: number, out?: THREE.Vector3): THREE.Vector3;
  normal(s: number, v: number): THREE.Vector3;
  /** titik di dalam tubuh: s sepanjang tubuh, a tinggi relatif (0 perut–1 punggung), b lebar relatif */
  point(s: number, a: number, b?: number): THREE.Vector3;
  size(s: number): number;
}

export interface FishState {
  cut: number; opacity: number; selected: string | null; swim: number;
  layers?: Record<string, boolean>; inflate?: number; flexMul?: Record<string, number>;
}

export interface Anchor { pos: THREE.Vector3; side: boolean }

export interface Fish {
  id: string; group: THREE.Group; body: Body; morph: Morph; U: FishUniforms; cutU: CutUniforms;
  anchors: Record<string, Anchor>; paths: OrganResult['paths']; parts: Map<string, THREE.Mesh[]>;
  apply(st: FishState, k: number): void;
  swimZ(x: number): number;
  dispose(): void;
}

function prof(p: Prof, s: number) {
  if (s <= p.sm) return p.R * Math.pow(Math.max(0, 1 - Math.pow(1 - s / p.sm, p.n)), 1 / p.m);
  const t = Math.min(1, (s - p.sm) / ((p.end ?? 1) - p.sm));
  return p.rp + (p.R - p.rp) * (0.5 + 0.5 * Math.cos(Math.PI * Math.pow(t, p.p)));
}
const spow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

export function makeBody(m: Morph): Body {
  const L = m.L;
  const x0 = -L * 0.57;
  const se = (s: number) => m.blunt + s * (1 - m.blunt);
  const cy = (s: number) => m.snoutY * L * Math.pow(1 - s, 3);
  const top = (s: number) => cy(s) + prof(m.top, se(s)) * L;
  const bot = (s: number) => cy(s) - prof(m.bot, se(s)) * L;
  const hw = (s: number) => prof(m.wid, se(s)) * L;
  const surf = (s: number, v: number, out = new THREE.Vector3()) => {
    const phi = v * Math.PI * 2;
    const yd = -Math.cos(phi);
    const zd = Math.sin(phi);
    const c = cy(s);
    const ry = yd > 0 ? top(s) - c : c - bot(s);
    return out.set(x0 + s * L, c + ry * spow(yd, m.ey), hw(s) * spow(zd, m.ez));
  };
  const normal = (s: number, v: number) => {
    const e = 0.004;
    const a = surf(Math.min(1, s + e), v).sub(surf(Math.max(0, s - e), v));
    const b = surf(s, v + e).sub(surf(s, v - e));
    const n = a.cross(b).normalize();
    const c = surf(s, v).sub(new THREE.Vector3(x0 + s * L, cy(s), 0));
    if (n.dot(c) < 0) n.negate();
    return n;
  };
  const flat = !!m.flat;
  const cw = 0.1 * L;
  const point = (s: number, a: number, b = 0) =>
    flat
      ? new THREE.Vector3(x0 + s * L, cy(s) + (0.05 + b * 0.25) * (top(s) - bot(s)), (0.62 - Math.min(a, 0.62)) * 2 * cw + (a > 0.62 ? 0 : 0.02 * L))
      : new THREE.Vector3(x0 + s * L, bot(s) + a * (top(s) - bot(s)), b * hw(s));
  const size = (s: number) => (flat ? Math.min(hw(s) * 1.6, 0.26 * L) : top(s) - bot(s));
  return { L, x0, flat, cy, top, bot, hw, surf, normal, point, size };
}

function bodyGeometry(b: Body, m: Morph) {
  const NS = 120;
  const NR = 56;
  const pos: number[] = [];
  const uv: number[] = [];
  const fl: number[] = [];
  const idx: number[] = [];
  const v3 = new THREE.Vector3();
  let maxW = 0.001;
  for (let i = 0; i <= 40; i++) maxW = Math.max(maxW, b.hw(i / 40));
  for (let i = 0; i <= NS + 1; i++) {
    const s = Math.pow(Math.min(1, i / NS), 1.15);
    for (let j = 0; j <= NR; j++) {
      const v = j / NR;
      if (i > NS) v3.set(b.x0 + b.L * 1.01, (b.top(1) + b.bot(1)) / 2, 0);
      else b.surf(s, v, v3);
      pos.push(v3.x, v3.y, v3.z);
      uv.push(s, v);
      if (m.wing) fl.push(0, m.wing * b.L * Math.pow(Math.abs(v3.z) / maxW, 1.7), 0, -s * 7);
      else fl.push(0, 0, 0, 0);
    }
  }
  for (let i = 0; i <= NS; i++) {
    for (let j = 0; j < NR; j++) {
      const a = i * (NR + 1) + j;
      const c = a + NR + 1;
      idx.push(a, c, a + 1, c, c + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aFlex', new THREE.Float32BufferAttribute(fl, 4));
  g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i <= NS + 1; i++) {
    const a = i * (NR + 1);
    const c = a + NR;
    v3.set(n.getX(a) + n.getX(c), n.getY(a) + n.getY(c), n.getZ(a) + n.getZ(c)).normalize();
    n.setXYZ(a, v3.x, v3.y, v3.z);
    n.setXYZ(c, v3.x, v3.y, v3.z);
  }
  return g;
}

function medianFin(body: Body, f: FinSpec, sign: 1 | -1) {
  const L = body.L;
  const rays = f.rays ?? 12;
  const h0 = f.h0 ?? 1;
  const h1 = f.h1 ?? 1;
  return gridGeo(Math.max(6, rays * 3), 6, (a, b, p, fl) => {
    const s = f.s0 + a * (f.s1 - f.s0);
    let h = f.h * L * Math.pow(Math.min(1, a / f.rise), 0.75) * Math.pow(Math.min(1, (1 - a) / f.fall), 0.75) * (h0 + (h1 - h0) * a);
    if (f.spiny && a < f.spiny) h *= 0.82 + 0.18 * Math.abs(Math.cos(Math.PI * a * rays));
    const sink = 0.014 * L;
    const base = sign > 0 ? body.top(s) - sink : body.bot(s) + sink;
    p.set(body.x0 + s * L + f.sweep * h * b, base + sign * (h + sink) * b, 0);
    fl.set(0, 0, 0.03 * L * (f.stiff ? 0.2 : 1) * Math.pow(b, 1.5), a * 4 + (sign > 0 ? 0 : 1.5));
  });
}

function caudalFin(body: Body, c: NonNullable<Morph['caudal']>) {
  const L = body.L;
  const ph = (body.top(1) - body.bot(1)) / 2;
  const cyE = (body.top(1) + body.bot(1)) / 2;
  return gridGeo(40, 8, (a, b, p, fl) => {
    const t = 2 * a - 1;
    const phi = t * c.spread + c.asym * 0.35;
    let R = c.fork >= 0 ? 1 - c.fork + c.fork * Math.pow(Math.abs(t), 1.4) : 1 + c.fork * t * t;
    R *= c.len * L * (1 + c.asym * t);
    p.set(body.x0 + L * 0.98 + b * R * Math.cos(phi), cyE + t * ph * 0.9 + b * R * Math.sin(phi), 0);
    fl.set(0, 0, 0.03 * L * b * b, -1.2 + Math.abs(t));
  });
}

function pairedFin(body: Body, f: PairedSpec, side: 1 | -1) {
  const L = body.L;
  const B = body.surf(f.s, f.v);
  B.addScaledVector(body.normal(f.s, f.v), -0.012 * L);
  const dir = new THREE.Vector3(...f.dir).normalize();
  const span = new THREE.Vector3(...f.span);
  span.addScaledVector(dir, -span.dot(dir)).normalize();
  const N = new THREE.Vector3().crossVectors(dir, span);
  const geo = gridGeo(18, 6, (a, b, p, fl) => {
    const t = 2 * a - 1;
    const ang = (t * f.spread) / 2;
    const R = f.len * L * (1 - (f.round ?? 0.3) * t * t) * (1 + (f.lead ?? 0) * t);
    p.copy(B).addScaledVector(span, t * f.width * L * 0.5 + Math.sin(ang) * R * b).addScaledVector(dir, Math.cos(ang) * R * b);
    p.z *= side;
    const amp = (f.stiff ? 0.006 : 0.035) * L * b * b;
    fl.set(N.x * amp, N.y * amp, N.z * amp * side, a * 1.5 + (side > 0 ? 0 : Math.PI));
  });
  const mid = B.clone().addScaledVector(dir, f.len * L * 0.55);
  return { geo, mid, B, dir };
}

/** Membangun satu model ikan 3D prosedural lengkap dengan organ dalam. */
export function buildFish(sp: Pick<Species, 'id' | 'morph'>): Fish {
  const m = sp.morph;
  const body = makeBody(m);
  const L = m.L;
  const U: FishUniforms = {
    uTime: { value: 0 }, uSwim: { value: m.swim.amp }, uSwimFreq: { value: m.swim.freq }, uWaveK: { value: m.swim.k }, uX0: { value: body.x0 }, uLen: { value: L },
  };
  const cutU: CutUniforms = {
    uCut: { value: 0 }, uWinA: { value: new THREE.Vector4(...m.winA) }, uWinB: { value: new THREE.Vector4(...m.winB) }, uGlow: { value: new THREE.Color(0, 0, 0) }, uCaustic: { value: 0.45 },
  };
  const group = new THREE.Group();
  const parts = new Map<string, THREE.Mesh[]>();
  interface HL { mat: THREE.MeshPhysicalMaterial; parts: string[]; organ: boolean; base: THREE.Color; dim: THREE.Color; flex: FlexUniforms; amp: number; boost: number }
  const hl: HL[] = [];
  const ghosts: THREE.Material[] = [];
  const organParts = new Set<string>();

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, pts: string[], layer: string, extra: Record<string, unknown> = {}) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData = { part: pts[0], parts: pts, layer, ...extra };
    mesh.frustumCulled = false;
    group.add(mesh);
    for (const p of pts) {
      if (!parts.has(p)) parts.set(p, []);
      parts.get(p)!.push(mesh);
    }
    return mesh;
  };
  const reg = (mat: THREE.MeshPhysicalMaterial, pts: string[], organ: boolean, flex: FlexUniforms, boost = 2.2) => {
    hl.push({ mat, parts: pts, organ, base: mat.color.clone(), dim: mat.color.clone().multiplyScalar(0.42), flex, amp: flex.uFlexAmp.value, boost });
  };
  const std = (color: string, pts: string[], o: { rough?: number; metal?: number; double?: boolean; amp?: number; freq?: number; emissive?: string } = {}) => {
    const mat = new THREE.MeshPhysicalMaterial({ color, roughness: o.rough ?? 0.4, metalness: o.metal ?? 0, clearcoat: 0.5, clearcoatRoughness: 0.3, emissive: new THREE.Color(o.emissive ?? '#2fd2ff'), emissiveIntensity: 0, side: o.double ? THREE.DoubleSide : THREE.FrontSide });
    const fx = patchMaterial(mat, U);
    fx.uFlexAmp.value = o.amp ?? 1;
    fx.uFlexFreq.value = o.freq ?? 3;
    reg(mat, pts, false, fx);
    return mat;
  };

  // ── Tubuh + dinding dalam
  const tex = skinTextures(sp.id, m.skin, m.headS);
  const bodyMat = new THREE.MeshPhysicalMaterial({ map: tex.map, bumpMap: tex.bump, bumpScale: m.skin.bump, roughness: m.skin.rough, metalness: m.skin.metal, clearcoat: m.flat ? 0.08 : 0.4, clearcoatRoughness: 0.3 });
  const bodyFlex = patchMaterial(bodyMat, U, cutU);
  bodyFlex.uFlexFreq.value = 2.3;
  const bodyGeo = bodyGeometry(body, m);
  const bodyMesh = add(bodyGeo, bodyMat, ['sisik'], 'kulit');
  bodyMesh.renderOrder = 2;
  const innerMat = new THREE.MeshStandardMaterial({ map: fleshTexture(), side: THREE.BackSide, roughness: 0.75 });
  const innerFlex = patchMaterial(innerMat, U);
  innerFlex.uFlexFreq.value = 2.3;
  const inner = new THREE.Mesh(bodyGeo, innerMat);
  inner.userData = { layer: 'kulit', inner: true };
  inner.frustumCulled = false;
  inner.visible = false;
  group.add(inner);

  const anchors: Record<string, Anchor> = {};

  // ── Sirip tunggal
  const finMat = (pts: string[], c: FinColors, rays: number, stiff?: boolean) => {
    const mat = new THREE.MeshPhysicalMaterial({ map: finTexture(c, rays), transparent: c.alpha < 1, side: THREE.DoubleSide, roughness: 0.5, clearcoat: 0.25, emissive: new THREE.Color('#2fd2ff'), emissiveIntensity: 0 });
    const fx = patchMaterial(mat, U);
    fx.uFlexFreq.value = stiff ? 2 : 3.2;
    reg(mat, pts, false, fx, stiff ? 4 : 2.4);
    return mat;
  };
  m.dorsal.forEach((f) => add(medianFin(body, f, 1), finMat(['sirip-punggung'], f.colors ?? m.fin, f.rays ?? 12, f.stiff), ['sirip-punggung'], 'sirip').renderOrder = 3);
  m.anal.forEach((f) => add(medianFin(body, f, -1), finMat(['sirip-dubur'], f.colors ?? m.fin, f.rays ?? 12, f.stiff), ['sirip-dubur'], 'sirip').renderOrder = 3);
  const midFin = (f: FinSpec, sign: number) => {
    const s = (f.s0 + f.s1) / 2;
    const h = f.h * L * ((f.h0 ?? 1) + (f.h1 ?? 1)) * 0.5;
    return new THREE.Vector3(body.x0 + s * L + f.sweep * h * 0.5, (sign > 0 ? body.top(s) : body.bot(s)) + sign * h * 0.55, 0);
  };
  if (m.dorsal[0]) anchors['sirip-punggung'] = { pos: midFin(m.dorsal[0], 1), side: false };
  if (m.anal[0]) anchors['sirip-dubur'] = { pos: midFin(m.anal[0], -1), side: false };
  const cyE = (body.top(1) + body.bot(1)) / 2;
  if (m.caudal) {
    const mat = finMat(['sirip-ekor'], m.fin, 18, false);
    (mat.userData.flex as FlexUniforms).uFlexFreq.value = m.swim.freq;
    add(caudalFin(body, m.caudal), mat, ['sirip-ekor'], 'sirip').renderOrder = 3;
    anchors['sirip-ekor'] = { pos: new THREE.Vector3(body.x0 + L * 0.98 + m.caudal.len * L * 0.55, cyE + m.caudal.len * L * 0.22, 0), side: false };
  } else {
    anchors['sirip-ekor'] = { pos: new THREE.Vector3(body.x0 + L * 0.86, body.top(0.86) + 0.01 * L, 0), side: false };
  }

  // ── Sirip berpasangan
  const paired = (f: PairedSpec | null, id: string) => {
    if (!f) return;
    for (const side of [1, -1] as const) {
      if (f.thread) {
        const B = body.surf(f.s, f.v);
        B.z *= side;
        const d = new THREE.Vector3(...f.dir).normalize();
        d.z *= side;
        const pts = [0, 0.3, 0.65, 1].map((t) => B.clone().addScaledVector(d, t * f.len * L).add(new THREE.Vector3(0, -0.05 * L * t * t, 0)));
        const geo = tubeGeo(pts, (t) => L * (0.0075 - 0.005 * t), 28, 6, (t, fl) => fl.set(0, 0.02 * L * t * t, 0.03 * L * t * t * side, t * 4));
        add(geo, std(m.fin.base, [id], { freq: 2.2 }), [id], 'sirip');
        if (side > 0) anchors[id] = { pos: B.clone().addScaledVector(d, 0.3 * f.len * L), side: true };
      } else {
        const r = pairedFin(body, f, side);
        const mesh = add(r.geo, finMat([id], m.fin, 10, f.stiff), [id], 'sirip', { cutHide: side > 0 && id === 'sirip-dada' && !m.flat });
        mesh.renderOrder = 3;
        if (id === 'sirip-dada') { const fm = mesh.material as THREE.Material; fm.userData.bt = fm.transparent; ghosts.push(fm); }
        if (side > 0) anchors[id] = { pos: r.mid, side: true };
      }
    }
  };
  paired(m.pectoral, 'sirip-dada');
  paired(m.pelvic, 'sirip-perut');
  if (!m.pectoral) anchors['sirip-dada'] = { pos: body.surf(0.32, 0.31), side: true };

  // ── Mata
  const Z = new THREE.Vector3(0, 0, 1);
  const eyeR = m.eye.r * L;
  for (const side of [1, -1] as const) {
    const P = body.surf(m.eye.s, m.eye.v);
    const n = body.normal(m.eye.s, m.eye.v);
    P.z *= side;
    n.z *= side;
    const c = P.clone().addScaledVector(n, -eyeR * 0.62);
    const q = new THREE.Quaternion().setFromUnitVectors(Z, n);
    const mx = new THREE.Matrix4().compose(c, q, new THREE.Vector3(1, 1, 1));
    const cap = (r: number, th: number) => new THREE.SphereGeometry(r, 24, 10, 0, Math.PI * 2, 0, th).rotateX(Math.PI / 2).applyMatrix4(mx);
    add(new THREE.SphereGeometry(eyeR, 24, 16).applyMatrix4(mx), std('#cfcabd', ['mata'], { rough: 0.25, metal: 0.3 }), ['mata'], 'kulit');
    add(cap(eyeR * 1.015, 1.05), std(m.eye.iris, ['mata'], { rough: 0.3, metal: 0.5 }), ['mata'], 'kulit');
    add(cap(eyeR * 1.03, 0.7), std('#050505', ['mata'], { rough: 0.05 }), ['mata'], 'kulit');
    const cornea = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, roughness: 0.02, clearcoat: 1, depthWrite: false });
    patchMaterial(cornea, U);
    add(new THREE.SphereGeometry(eyeR * 1.08, 24, 16).applyMatrix4(mx), cornea, ['mata'], 'kulit').renderOrder = 4;
    if (side > 0) anchors.mata = { pos: P.clone().addScaledVector(n, eyeR * 0.6), side: true };
  }

  // ── Mulut
  let mouthPos: THREE.Vector3;
  if (m.mouth.ventral) {
    const s = m.mouth.s ?? 0.08;
    const R = (m.mouth.size ?? 0.04) * L;
    const P = body.surf(s, 0);
    const g = new THREE.TorusGeometry(R, 0.011 * L, 8, 24, Math.PI).rotateX(Math.PI / 2).rotateY(-Math.PI / 2);
    g.scale(0.7, 0.5, 1).translate(P.x + R * 0.5, P.y - 0.002 * L, 0);
    add(g, std(m.mouth.lip, ['mulut'], { rough: 0.6 }), ['mulut'], 'kulit');
    mouthPos = P.clone();
    anchors.mulut = { pos: P.clone().add(new THREE.Vector3(0, -0.01 * L, 0)), side: false };
  } else {
    const c0 = new THREE.Vector3(body.x0, (body.top(0) + body.bot(0)) / 2, 0);
    const ry = (body.top(0) - body.bot(0)) / 2;
    const rz = body.hw(0);
    const flexY = (g: THREE.BufferGeometry) => {
      const p = g.attributes.position;
      const fl = new Float32Array(p.count * 4);
      for (let i = 0; i < p.count; i++) fl[i * 4 + 1] = (p.getY(i) - c0.y) * 0.3;
      g.setAttribute('aFlex', new THREE.BufferAttribute(fl, 4));
      return g;
    };
    const cav = new THREE.SphereGeometry(1, 18, 12).scale(ry * 0.9, ry * 0.9, rz * 0.92).translate(c0.x + ry * 0.45, c0.y, 0);
    add(flexY(cav), std('#2b0d12', ['mulut'], { rough: 0.8, freq: 2.2 }), ['mulut'], 'kulit');
    const lips = new THREE.TorusGeometry(1, 0.3, 10, 30).rotateY(Math.PI / 2).scale(ry * 1.3, ry * 0.98, rz * 0.98).translate(c0.x + ry * 0.1, c0.y, 0);
    add(flexY(lips), std(m.mouth.lip, ['mulut'], { rough: 0.45, freq: 2.2 }), ['mulut'], 'kulit');
    mouthPos = c0.clone();
    anchors.mulut = { pos: c0.clone().add(new THREE.Vector3(-0.012 * L, 0, 0)), side: false };
  }

  // ── Sungut (lele, mas)
  if (m.barbels) {
    const vs = m.barbels.length > 2 ? [0.1, 0.19, 0.29, 0.39] : [0.17, 0.23];
    m.barbels.forEach((len, i) => {
      for (const side of [1, -1] as const) {
        const B = body.surf(0.018, vs[i]);
        B.z *= side;
        const l = len * L;
        const pts = [B, B.clone().add(new THREE.Vector3(-0.25 * l, 0.04 * l, 0.5 * l * side)), B.clone().add(new THREE.Vector3(0.1 * l, -0.1 * l, 1.0 * l * side)), B.clone().add(new THREE.Vector3(0.62 * l, -0.3 * l, 1.25 * l * side))];
        add(tubeGeo(pts, (t) => L * (0.007 - 0.0055 * t), 20, 6, (t, f) => f.set(0, 0.012 * L * t * t, 0.01 * L * t * t, t * 3 + i * 2)), std(m.fin.ray, ['mulut'], { freq: 2.6 }), ['mulut'], 'kulit');
      }
    });
  }

  // ── Lubang hidung
  for (const side of [1, -1] as const) {
    const P = body.surf(m.nostril.s, m.nostril.v);
    const n = body.normal(m.nostril.s, m.nostril.v);
    P.z *= side;
    n.z *= side;
    add(blobGeo(P.clone().addScaledVector(n, -0.002 * L), 0.0085 * L, 0.006 * L, 0.006 * L), std('#120c0a', ['lubang-hidung'], { rough: 0.7 }), ['lubang-hidung'], 'kulit');
    if (side > 0) anchors['lubang-hidung'] = { pos: P.clone().addScaledVector(n, 0.004 * L), side: true };
  }

  // ── Operkulum / celah insang
  if (m.operculum) {
    const ds = 0.1;
    const sF = m.headS - ds;
    for (const side of [1, -1] as const) {
      const geo = gridGeo(10, 16, (a, bb, p, fl) => {
        const b = bb * 2 - 1;
        const v = 0.235 + b * 0.15;
        const s = sF + a * ds * Math.sqrt(1 - 0.88 * b * b);
        body.surf(s, v, p);
        const n = body.normal(s, v);
        p.addScaledVector(n, L * (0.0015 + 0.011 * Math.pow(a, 1.3) * (1 - Math.pow(Math.abs(b), 3))));
        const k = 0.01 * L * a * a;
        fl.set(n.x * k, n.y * k, n.z * k * side, 1.6);
        p.z *= side;
      });
      const uvA = geo.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uvA.count; i++) {
        const a = uvA.getX(i), b = uvA.getY(i) * 2 - 1;
        const v = 0.235 + b * 0.15;
        uvA.setXY(i, sF + a * ds * Math.sqrt(1 - 0.88 * b * b), side > 0 ? v : 1 - v);
      }
      const mat = new THREE.MeshPhysicalMaterial({ map: tex.map, color: '#ffffff', roughness: m.skin.rough, metalness: m.skin.metal, clearcoat: 0.6, clearcoatRoughness: 0.28, side: THREE.DoubleSide, emissive: new THREE.Color('#2fd2ff'), emissiveIntensity: 0 });
      const ofx = patchMaterial(mat, U);
      ofx.uFlexFreq.value = 2.2;
      reg(mat, ['operkulum'], false, ofx, 3.5);
      ghosts.push(mat);
      add(geo, mat, ['operkulum'], 'kulit', { cutHide: side > 0 }).renderOrder = 3;
    }
    anchors.operkulum = { pos: body.surf(m.headS - 0.035, 0.235).addScaledVector(body.normal(m.headS - 0.035, 0.235), 0.015 * L), side: true };
  } else {
    const n = m.gillSlits ?? 0;
    for (let i = 0; i < n; i++) {
      for (const side of [1, -1] as const) {
        const s = m.headS - 0.045 + i * 0.016;
        const pts = [0.17, 0.21, 0.25, 0.29].map((v) => { const p = body.surf(s + (v - 0.23) * 0.06, v).addScaledVector(body.normal(s, v), 0.001 * L); p.z *= side; return p; });
        add(tubeGeo(pts, (t) => L * 0.0042 * Math.sin(Math.PI * t), 12, 6), std('#1a1310', ['operkulum'], { rough: 0.7 }), ['operkulum'], 'kulit', { cutHide: side > 0 });
      }
    }
    anchors.operkulum = { pos: m.flat ? body.surf(0.2, 0.03) : body.surf(m.headS - 0.012, 0.23), side: !m.flat };
  }

  // ── Gurat sisi
  for (const side of [1, -1] as const) {
    const pts: THREE.Vector3[] = [];
    const end = m.flat ? 0.55 : 0.97;
    const vv = m.flat ? 0.43 : 0.29;
    for (let i = 0; i <= 22; i++) {
      const s = m.headS + 0.012 + (i / 22) * (end - m.headS - 0.012);
      const p = body.surf(s, vv).addScaledVector(body.normal(s, vv), 0.0015 * L);
      p.z *= side;
      pts.push(p);
    }
    const mat = std(m.flat ? '#6a5a2a' : '#2c2219', ['gurat-sisi'], { rough: 0.6 });
    ghosts.push(mat);
    add(tubeGeo(pts, () => L * (m.flat ? 0.0018 : 0.0032), 60, 5), mat, ['gurat-sisi'], 'kulit', { cutHide: side > 0 && !m.flat }).renderOrder = 3;
  }
  anchors['gurat-sisi'] = { pos: body.surf(m.flat ? 0.42 : 0.7, m.flat ? 0.43 : 0.29), side: true };
  anchors.sisik = { pos: body.surf(m.flat ? 0.3 : 0.52, m.flat ? 0.45 : 0.37), side: true };

  // ── Duri ekor pari
  if (m.sting) {
    const a = body.surf(0.7, 0.5);
    add(tubeGeo([a, a.clone().add(new THREE.Vector3(0.07 * L, 0.012 * L, 0)), a.clone().add(new THREE.Vector3(0.14 * L, 0.008 * L, 0))], (t) => L * 0.006 * (1 - t), 10, 6), std('#e8e0c8', ['sirip-ekor'], { rough: 0.4 }), ['sirip-ekor'], 'sirip');
  }

  // ── Organ dalam
  const put = (geo: THREE.BufferGeometry, color: string, pts: string[], layer: string, o: PutOpt = {}) => {
    const mat = new THREE.MeshPhysicalMaterial({ color, map: o.map ?? null, roughness: o.rough ?? 0.36, clearcoat: 0.75, clearcoatRoughness: 0.22, emissive: new THREE.Color(o.map ? '#ff4458' : color), emissiveIntensity: 0, side: o.double ? THREE.DoubleSide : THREE.FrontSide });
    const fx = patchMaterial(mat, U);
    fx.uFlexAmp.value = o.amp ?? 1;
    fx.uFlexFreq.value = o.freq ?? 3;
    reg(mat, pts, true, fx, o.boost ?? 1);
    pts.forEach((p) => organParts.add(p));
    add(geo, mat, pts, layer, { organ: true });
    return fx;
  };
  const org = buildOrgans(body, m, put, mouthPos);
  for (const [k, v] of Object.entries(org.anchors)) anchors[k] = { pos: v, side: false };

  const tmp = new THREE.Color();
  const lerp = THREE.MathUtils.lerp;
  const apply = (st: FishState, k: number) => {
    cutU.uCut.value = lerp(cutU.uCut.value, st.cut, k);
    bodyMat.opacity = lerp(bodyMat.opacity, st.opacity, k);
    const tr = bodyMat.opacity < 0.985;
    if (bodyMat.transparent !== tr) {
      bodyMat.transparent = tr;
      bodyMat.depthWrite = !tr;
      for (const g of ghosts) { g.transparent = tr || !!g.userData.bt; g.depthWrite = !tr; }
    }
    for (const g of ghosts) g.opacity = bodyMat.opacity;
    const cut = cutU.uCut.value;
    const showOrg = cut > 0.04 || bodyMat.opacity < 0.9 || st.layers?.kulit === false;
    U.uSwim.value = lerp(U.uSwim.value, st.swim * m.swim.amp, k);
    for (const o of group.children) {
      const ud = o.userData;
      let vis = st.layers ? st.layers[ud.layer] !== false : true;
      if (ud.organ) vis = vis && showOrg;
      if (ud.cutHide) vis = vis && cut < 0.25;
      if (ud.inner) vis = vis && cut > 0.04;
      o.visible = vis;
    }
    const pulse = 0.6 + 0.4 * Math.sin(U.uTime.value * 5);
    const sel = st.selected;
    const organSel = sel != null && organParts.has(sel);
    for (const h of hl) {
      const on = sel != null && h.parts.includes(sel);
      h.mat.emissiveIntensity = lerp(h.mat.emissiveIntensity, on ? 0.2 + 0.55 * pulse : 0, k);
      if (h.organ) h.mat.color.lerp(organSel && !on ? h.dim : h.base, k);
      const mul = st.flexMul ? st.flexMul[h.parts[0]] ?? 1 : 1;
      h.flex.uFlexAmp.value = lerp(h.flex.uFlexAmp.value, h.amp * (on ? h.boost : 1) * mul, k);
    }
    if (org.bladder && st.inflate != null) org.bladder.uFlexStatic.value = lerp(org.bladder.uFlexStatic.value, st.inflate, k);
    tmp.setRGB(0.08, 0.6, 0.85).multiplyScalar(sel === 'sisik' ? 0.3 * pulse : 0);
    cutU.uGlow.value.lerp(tmp, k);
  };

  const swimZ = (x: number) => {
    const fs = Math.min(1.6, Math.max(0, (x - body.x0) / L));
    return U.uSwim.value * (0.012 + 0.1 * fs * fs) * L * Math.sin(U.uTime.value * m.swim.freq - fs * m.swim.k);
  };

  const dispose = () => {
    group.traverse((o) => {
      const me = o as THREE.Mesh;
      if (me.isMesh) {
        me.geometry.dispose();
        (me.material as THREE.Material).dispose();
      }
    });
  };

  return { id: sp.id, group, body, morph: m, U, cutU, anchors, paths: org.paths, parts, apply, swimZ, dispose };
}
