import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { partById } from '../data/parts';
import { speciesById } from '../data/species';
import { addLights, applyEnv } from './env';
import { buildFish, type Fish, type FishState } from './fish';

/**
 * Perender di luar layar: menghasilkan thumbnail spesies, ilustrasi bagian tubuh,
 * dan tampak samping (beserta koordinat hotspot 2D) langsung dari model 3D.
 */
let R: { gl: THREE.WebGLRenderer; scene: THREE.Scene; cam: THREE.PerspectiveCamera } | null = null;
const fishCache = new Map<string, Fish>();

function ctx() {
  if (!R) {
    const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    gl.setPixelRatio(1);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    const scene = new THREE.Scene();
    addLights(scene);
    applyEnv(gl, scene);
    R = { gl, scene, cam: new THREE.PerspectiveCamera(28, 1.5, 0.05, 100) };
  }
  return R;
}

function getFish(id: string) {
  let f = fishCache.get(id);
  if (!f) {
    f = buildFish(speciesById(id));
    f.U.uTime.value = 1.2;
    fishCache.set(id, f);
  }
  return f;
}

const BASE: FishState = { cut: 0, opacity: 1, selected: null, swim: 0 };

function boxOf(fish: Fish, filter?: (o: THREE.Object3D) => boolean) {
  const box = new THREE.Box3();
  for (const o of fish.group.children) {
    const me = o as THREE.Mesh;
    if (!me.isMesh || !o.visible || (filter && !filter(o))) continue;
    if (!me.geometry.boundingBox) me.geometry.computeBoundingBox();
    box.union(me.geometry.boundingBox!);
  }
  return box;
}

function shoot(fish: Fish, w: number, h: number, target: THREE.Vector3, dir: THREE.Vector3, dist: number) {
  const { gl, scene, cam } = ctx();
  gl.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  cam.position.copy(target).addScaledVector(dir.clone().normalize(), dist);
  cam.up.set(0, 1, 0);
  if (Math.abs(dir.clone().normalize().y) > 0.98) cam.up.set(-1, 0, 0);
  cam.lookAt(target);
  cam.updateMatrixWorld();
  scene.add(fish.group);
  gl.render(scene, cam);
  const url = gl.domElement.toDataURL('image/png');
  scene.remove(fish.group);
  return url;
}

function fitDist(box: THREE.Box3, aspect: number, dir: THREE.Vector3, pad = 1.12) {
  const s = box.getSize(new THREE.Vector3());
  const d = dir.clone().normalize();
  // ukuran layar kira-kira: proyeksi kotak pada bidang pandang
  const wide = Math.abs(d.z) * s.x + Math.abs(d.x) * s.z;
  const tall = Math.abs(d.y) > 0.6 ? s.z + s.y * 0.3 : s.y + Math.abs(d.y) * s.z;
  const t = Math.tan((28 * Math.PI) / 360);
  return (Math.max(wide / aspect, tall) / 2 / t) * pad + (Math.abs(d.z) * s.z + Math.abs(d.y) * s.y) / 2;
}

export function speciesThumb(id: string): string {
  const fish = getFish(id);
  fish.apply(BASE, 1);
  const box = boxOf(fish);
  const c = new THREE.Vector3(...fish.morph.cam).normalize();
  const dir = fish.morph.flat ? c : new THREE.Vector3(-0.32, 0.16, 1);
  return shoot(fish, 520, 340, box.getCenter(new THREE.Vector3()), dir, fitDist(box, 520 / 340, dir, 1.05));
}

export function partImage(speciesId: string, partId: string): string {
  const part = partById(partId);
  const sp = speciesById(speciesId);
  const fish = getFish(sp.absent[partId] ? 'nila' : speciesId);
  const m = fish.morph;
  if (!part || !fish.anchors[partId]) return '';
  const W = 440, H = 270;
  if (part.group === 'internal') {
    fish.apply({ ...BASE, opacity: 0.5 }, 1);
    for (const o of fish.group.children) o.visible = !!o.userData.organ && (o.userData.parts as string[]).includes(partId);
    const box = boxOf(fish);
    const dir = m.flat ? new THREE.Vector3(-0.15, 1, 0.5) : new THREE.Vector3(-0.25, 0.18, 1);
    const url = shoot(fish, W, H, box.getCenter(new THREE.Vector3()), dir, fitDist(box, W / H, dir, 1.3));
    return url;
  }
  fish.apply({ ...BASE, selected: null }, 1);
  const a = fish.anchors[partId].pos;
  let dir = m.flat ? new THREE.Vector3(-0.3, 1, 0.75) : new THREE.Vector3(-0.3, 0.14, 1);
  if (partId === 'mulut' && !m.mouth.ventral) dir = new THREE.Vector3(-1, 0.1, 0.9);
  if (m.mouth.ventral && (partId === 'mulut' || (m.flat && (partId === 'lubang-hidung' || partId === 'operkulum')))) dir = new THREE.Vector3(-0.4, -0.8, 0.5);
  return shoot(fish, W, H, a, dir, part.zoom * m.L * 2.1);
}

export interface SideView { url: string; pts: Record<string, [number, number]>; headX: number; trunkX: number; w: number; h: number }

export function sideView(speciesId: string, internal: boolean): SideView {
  const fish = getFish(speciesId);
  const m = fish.morph;
  const W = 960, H = m.flat ? 640 : 540;
  fish.apply({ ...BASE, cut: internal ? 1 : 0 }, 1);
  const box = boxOf(fish, (o) => !o.userData.organ);
  const dir = m.flat ? new THREE.Vector3(0, 1, 0.001) : new THREE.Vector3(0, 0.03, 1);
  const url = shoot(fish, W, H, box.getCenter(new THREE.Vector3()), dir, fitDist(box, W / H, dir, 1.16));
  const cam = ctx().cam;
  const pr = (v: THREE.Vector3): [number, number] => {
    const p = v.clone().project(cam);
    return [((p.x + 1) / 2) * 100, ((1 - p.y) / 2) * 100];
  };
  const pts: Record<string, [number, number]> = {};
  for (const [k, a] of Object.entries(fish.anchors)) pts[k] = pr(a.pos);
  const b = fish.body;
  return { url, pts, headX: pr(new THREE.Vector3(b.x0 + m.headS * b.L, 0, 0))[0], trunkX: pr(new THREE.Vector3(b.x0 + (m.headS + 0.41) * b.L, 0, 0))[0], w: W, h: H };
}

/* ── antrean agar render tidak memblokir antarmuka ── */
const results = new Map<string, unknown>();
const waiting = new Map<string, ((v: unknown) => void)[]>();
let chain: Promise<void> = Promise.resolve();

export function snap<T>(key: string, fn: () => T): Promise<T> {
  if (results.has(key)) return Promise.resolve(results.get(key) as T);
  return new Promise<T>((resolve) => {
    const list = waiting.get(key);
    if (list) { list.push(resolve as (v: unknown) => void); return; }
    waiting.set(key, [resolve as (v: unknown) => void]);
    chain = chain.then(
      () =>
        new Promise<void>((done) => {
          setTimeout(() => {
            let v: unknown = null;
            try { v = fn(); } catch (e) { console.warn('snapshot gagal', key, e); }
            results.set(key, v);
            (waiting.get(key) ?? []).forEach((r) => r(v));
            waiting.delete(key);
            done();
          }, 16);
        })
    );
  });
}

export function useSnap<T>(key: string | null, fn: () => T): T | null {
  const [v, setV] = useState<T | null>(() => (key && results.has(key) ? (results.get(key) as T) : null));
  useEffect(() => {
    let live = true;
    if (!key) { setV(null); return; }
    if (results.has(key)) { setV(results.get(key) as T); return; }
    setV(null);
    snap(key, fn).then((r) => { if (live) setV(r); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return v;
}

export const useThumb = (id: string) => useSnap('thumb:' + id, () => speciesThumb(id));
export const usePartImage = (speciesId: string, partId: string | null) =>
  useSnap(partId ? `part:${speciesId}:${partId}` : null, () => partImage(speciesId, partId!));
export const useSideView = (id: string, internal: boolean) => useSnap(`side:${id}:${internal}`, () => sideView(id, internal));
