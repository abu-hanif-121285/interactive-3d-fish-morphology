import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { PART_IDS, partById } from '../data/parts';
import { speciesById, type Species } from '../data/species';
import { applyEnv } from '../three/env';
import { buildFish, makeBody, type Fish } from '../three/fish';
import { cn } from '../utils/cn';

export interface StageApi {
  zoom(f: number): void;
  rotate(dTheta: number, dPhi: number): void;
  pan(dx: number, dy: number): void;
  reset(): void;
  screenshot(): string;
  exportGLB(): Promise<Blob>;
}

export interface SimTick { stage: number; t: number; total: number; gas: number }
export interface SimProps {
  id: string; playing: boolean; speed: number; resetKey: number; durs: number[];
  seek?: { t: number; key: number }; gas?: number; onTick?: (i: SimTick) => void;
}

export interface StageProps {
  speciesId: string;
  internal?: boolean;
  cut?: number;
  opacity?: number;
  selected?: string | null;
  onSelect?: (id: string) => void;
  /** false = hanya hotspot yang dapat dipilih (mis. pada kuis) */
  pickMesh?: boolean;
  hotspots?: 'label' | 'dot' | 'none';
  hotspotIds?: string[];
  autoRotate?: boolean;
  panMode?: boolean;
  swim?: number;
  layers?: Record<string, boolean>;
  flexMul?: Record<string, number>;
  pose?: { yaw: number; pitch: number };
  sim?: SimProps;
  measure?: boolean;
  custom?: THREE.Object3D | null;
  apiRef?: MutableRefObject<StageApi | null>;
  onKey?: (action: 'auto' | 'label' | 'transparan' | 'potong' | 'tutup') => void;
  className?: string;
  /** menaikkan posisi model di layar (memberi ruang untuk bilah alat di bawah) */
  lift?: number;
}

const smooth = (x: number) => x * x * (3 - 2 * x);

/* ─────────────── partikel simulasi ─────────────── */
function SimLayer({ fish, sim, fx }: { fish: Fish; sim: SimProps; fx: MutableRefObject<{ y: number; inflate: number }> }) {
  const N = 96;
  const inst = useRef<THREE.InstancedMesh>(null);
  const time = useRef(0);
  const simRef = useRef(sim);
  simRef.current = sim;
  const tick = useRef(0);
  const curves = useMemo(
    () => ({
      water: new THREE.CatmullRomCurve3(fish.paths.water, false, 'centripetal'),
      food: new THREE.CatmullRomCurve3(fish.paths.food, false, 'centripetal'),
      blood: new THREE.CatmullRomCurve3(fish.paths.blood, true, 'centripetal'),
    }),
    [fish]
  );
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({ ph: (i + Math.random() * 0.6) / N, a: Math.random() - 0.5, b: Math.random() - 0.5, c: Math.random() - 0.5 })), []);
  useEffect(() => { time.current = 0; }, [sim.resetKey, sim.id]);
  const seekKey = sim.seek?.key;
  useEffect(() => { if (simRef.current.seek) time.current = simRef.current.seek.t; }, [seekKey]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const col = useMemo(() => new THREE.Color(), []);
  const C = useMemo(() => ({ o2: new THREE.Color('#7df3ff'), co2: new THREE.Color('#3f74c9'), red: new THREE.Color('#ff3348'), blue: new THREE.Color('#5a6cff'), food: new THREE.Color('#d99a3e'), waste: new THREE.Color('#5e4320'), flow: new THREE.Color('#bfefff') }), []);

  useFrame((_, dtRaw) => {
    const s = simRef.current;
    const dt = Math.min(dtRaw, 0.05);
    if (s.playing) time.current += dt * s.speed;
    const total = s.durs.reduce((a, b) => a + b, 0) || 1;
    const tt = time.current % total;
    let stage = 0;
    let acc = 0;
    for (let i = 0; i < s.durs.length; i++) { if (tt < acc + s.durs[i]) { stage = i; break; } acc += s.durs[i]; }
    const prog = (tt - acc) / (s.durs[stage] || 1);
    const mesh = inst.current;
    if (!mesh) return;
    const L = fish.morph.L;
    const T = time.current;
    let n = 0;
    let gas = s.gas ?? 0.5;
    const put = (scale: number, sx = 1) => {
      dummy.position.copy(v);
      dummy.scale.set(scale * sx, scale, scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);
      mesh.setColorAt(n, col);
      n++;
    };
    if (s.id === 'napas') {
      for (let i = 0; i < N; i++) {
        const sd = seeds[i];
        const u = (sd.ph + T * 0.16) % 1;
        curves.water.getPoint(u, v);
        const j = L * (u < 0.12 || u > 0.72 ? 0.045 : 0.014);
        v.x += sd.a * j; v.y += sd.b * j * 1.4; v.z += sd.c * j + fish.swimZ(v.x);
        col.copy(C.o2).lerp(C.co2, smooth(Math.min(1, Math.max(0, (u - 0.42) / 0.2))));
        put(L * 0.0065);
      }
    } else if (s.id === 'darah') {
      const mk = fish.paths.marks;
      for (let i = 0; i < 70; i++) {
        const sd = seeds[i];
        const u = (sd.ph + T * 0.055) % 1;
        curves.blood.getPoint(u, v);
        v.y += sd.b * L * 0.004; v.z += sd.c * L * 0.004 + fish.swimZ(v.x);
        const ox = u < mk.gillIn ? 0 : u < mk.gillOut ? (u - mk.gillIn) / (mk.gillOut - mk.gillIn) : u < mk.tail ? 1 - 0.25 * ((u - mk.gillOut) / (mk.tail - mk.gillOut)) : Math.max(0, 0.75 - (u - mk.tail) * 12);
        col.copy(C.blue).lerp(C.red, ox);
        put(L * 0.0085);
      }
    } else if (s.id === 'cerna') {
      const u0 = tt / total;
      for (let i = 0; i < 7; i++) {
        const u = Math.min(1, Math.max(0, u0 * 1.04 - i * 0.006));
        curves.food.getPoint(u, v);
        const sd = seeds[i];
        const wob = L * 0.006 * (1 + Math.sin(T * 5 + i));
        v.x += sd.a * wob; v.y += sd.b * wob; v.z += sd.c * wob + fish.swimZ(v.x);
        col.copy(C.food).lerp(C.waste, smooth(Math.min(1, u * 1.2)));
        put(L * (0.0085 - 0.004 * u));
      }
    } else if (s.id === 'sirip') {
      for (let i = 0; i < N; i++) {
        const sd = seeds[i];
        v.set(((sd.ph * 9 + T * 1.5) % 9) - 4.5, sd.a * 3.6, sd.b * 3.6);
        col.copy(C.flow);
        put(L * 0.0035, 7);
      }
    } else if (s.id === 'gelembung') {
      if (s.playing) {
        gas = stage === 0 ? 0.5 + 0.45 * smooth(prog) : stage === 1 ? 0.95 - 0.9 * smooth(prog) : 0.05 + 0.45 * smooth(prog);
      }
      for (let i = 0; i < 26; i++) {
        const sd = seeds[i];
        v.set(sd.a * 7, ((sd.ph * 30 + T * 0.35) % 6) - 3, sd.b * 3 - 1.5);
        col.copy(C.flow);
        put(L * (0.006 + 0.006 * Math.abs(sd.c)));
      }
    }
    fx.current.y = s.id === 'gelembung' ? (gas - 0.5) * 2.6 : 0;
    fx.current.inflate = s.id === 'gelembung' ? (gas - 0.5) * 1.0 : 0;
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    tick.current += dt;
    if (tick.current > 0.09) { tick.current = 0; s.onTick?.({ stage, t: tt, total, gas }); }
  });

  return (
    <instancedMesh ref={inst} args={[undefined, undefined, N]} frustumCulled={false} renderOrder={5}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial toneMapped={false} transparent opacity={0.92} depthTest={sim.id === 'sirip' || sim.id === 'gelembung'} />
    </instancedMesh>
  );
}

/* ─────────────── proyeksi label (hotspot & ukuran) ke lapisan DOM ─────────────── */
type Els = MutableRefObject<Record<string, HTMLElement | null>>;
interface Pt { pos: THREE.Vector3; side?: boolean; still?: boolean }

function Projector({ fish, els, points }: { fish: Fish; els: Els; points: Record<string, Pt> }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  const c = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const parent = fish.group.parent;
    if (!parent) return;
    c.copy(camera.position);
    parent.worldToLocal(c);
    const back = c.z < 0;
    for (const key in els.current) {
      const el = els.current[key];
      if (!el) continue;
      const a = points[key];
      if (!a) { el.style.display = 'none'; continue; }
      v.set(a.pos.x, a.pos.y, a.side && back ? -a.pos.z : a.pos.z);
      if (!a.still) v.z += fish.swimZ(a.pos.x);
      parent.localToWorld(v).project(camera);
      if (v.z > 1) { el.style.display = 'none'; continue; }
      el.style.display = 'block';
      el.style.transform = `translate3d(${(((v.x + 1) / 2) * size.width).toFixed(1)}px,${(((1 - v.y) / 2) * size.height).toFixed(1)}px,0)`;
    }
  });
  return null;
}

/* ─────────────── garis ukur morfometri ─────────────── */
interface Measure { id: string; nama: string; val: number; a: [number, number, number]; c: [number, number, number]; color: string }
const measureCache = new Map<string, Measure[]>();
function measureData(sp: Species): Measure[] {
  const hit = measureCache.get(sp.id);
  if (hit) return hit;
  const m = sp.morph;
  const b = makeBody(m);
  const xe = b.x0 + b.L * 0.98 + (m.caudal ? m.caudal.len * b.L * (1 - Math.max(0, m.caudal.fork) * 0.1) : 0.02 * b.L);
  let yMin = 0, yMax = 0, sMax = 0.3, hMax = 0;
  for (let i = 0; i <= 50; i++) { const t = i / 50; yMin = Math.min(yMin, b.bot(t)); yMax = Math.max(yMax, b.top(t)); if (b.top(t) - b.bot(t) > hMax) { hMax = b.top(t) - b.bot(t); sMax = t; } }
  const tl = xe - b.x0;
  const unit = sp.panjangCm / tl;
  const xs = b.x0 + sMax * b.L;
  const z = b.hw(sMax) + 0.05;
  const out: Measure[] = [
    { id: 'TL', nama: 'Panjang total', val: tl * unit, a: [b.x0, yMin - 0.75, 0], c: [xe, yMin - 0.75, 0], color: '#ffc93c' },
    { id: 'SL', nama: 'Panjang baku', val: b.L * unit, a: [b.x0, yMin - 0.42, 0], c: [b.x0 + b.L, yMin - 0.42, 0], color: '#5ee7ff' },
    { id: 'HL', nama: 'Panjang kepala', val: m.headS * b.L * unit, a: [b.x0, yMax + 0.7, 0], c: [b.x0 + m.headS * b.L, yMax + 0.7, 0], color: '#ff9a8b' },
    { id: 'BD', nama: 'Tinggi badan', val: hMax * unit, a: [xs, b.bot(sMax), z], c: [xs, b.top(sMax), z], color: '#9dff9a' },
  ];
  measureCache.set(sp.id, out);
  return out;
}

function Measures({ data }: { data: Measure[] }) {
  return (
    <>
      {data.map((x) => (
        <group key={x.id}>
          <Line points={[x.a, x.c]} color={x.color} lineWidth={2.5} depthTest={false} />
          {[x.a, x.c].map((p, i) => (
            <mesh key={i} position={p}><sphereGeometry args={[0.035, 10, 8]} /><meshBasicMaterial color={x.color} depthTest={false} toneMapped={false} /></mesh>
          ))}
        </group>
      ))}
    </>
  );
}

/* ─────────────── adegan ─────────────── */
function Scene(p: StageProps & { els: Els }) {
  const { gl, scene, camera, size } = useThree();
  const sp = speciesById(p.speciesId);
  const fish = useMemo(() => buildFish(sp), [sp]);
  useEffect(() => () => fish.dispose(), [fish]);
  useEffect(() => applyEnv(gl, scene), [gl, scene]);
  const pr = useRef(p);
  pr.current = p;
  const holder = useRef<THREE.Group>(null);
  const ctl = useRef<any>(null);
  const fresh = useRef(true);
  const fx = useRef({ y: 0, inflate: 0 });
  const pend = useRef({ zoom: 0, th: 0, ph: 0, px: 0, py: 0, reset: false });
  const aspect = size.width / Math.max(1, size.height);
  const home = useMemo(() => new THREE.Vector3(...sp.morph.cam).multiplyScalar(0.86 * Math.max(1, 1.45 / aspect)), [sp, aspect]);
  const homeRef = useRef(home);
  homeRef.current = home;
  const tY = -(p.lift ?? 0) * home.length() / 7.5;
  const tYRef = useRef(tY);
  tYRef.current = tY;

  useEffect(() => {
    fresh.current = true;
    camera.position.copy(homeRef.current);
    if (ctl.current) { ctl.current.target.set(0, tYRef.current, 0); ctl.current.update(); }
  }, [fish, camera, tY]);
  useEffect(() => { if (!p.sim) fx.current = { y: 0, inflate: 0 }; }, [p.sim]);

  useEffect(() => {
    if (!p.apiRef) return;
    const pe = pend.current;
    p.apiRef.current = {
      zoom: (f) => { pe.zoom += Math.log(f); },
      rotate: (a, b) => { pe.th += a; pe.ph += b; },
      pan: (x, y) => { pe.px += x; pe.py += y; },
      reset: () => { pe.reset = true; pe.zoom = pe.th = pe.ph = pe.px = pe.py = 0; },
      screenshot: () => { gl.render(scene, camera); return gl.domElement.toDataURL('image/png'); },
      exportGLB: () =>
        new Promise<Blob>((res, rej) => {
          new GLTFExporter().parse(pr.current.custom ?? fish.group, (out) => res(new Blob([out as ArrayBuffer], { type: 'model/gltf-binary' })), (e) => rej(e), { binary: true, onlyVisible: true });
        }),
    };
    return () => { if (p.apiRef) p.apiRef.current = null; };
  }, [p.apiRef, gl, scene, camera, fish]);

  const sph = useMemo(() => new THREE.Spherical(), []);
  const off = useMemo(() => new THREE.Vector3(), []);
  const vx = useMemo(() => new THREE.Vector3(), []);
  const vy = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const q = pr.current;
    fish.U.uTime.value += dt;
    const k = fresh.current ? 1 : 1 - Math.exp(-dt * 7);
    fresh.current = false;
    fish.apply({ cut: q.cut ?? 0, opacity: q.opacity ?? 1, selected: q.selected ?? null, swim: q.swim ?? 1, layers: q.layers, flexMul: q.flexMul, inflate: fx.current.inflate }, k);
    const h = holder.current;
    if (h) {
      const t = fish.U.uTime.value;
      const ks = 1 - Math.exp(-dt * 2.2);
      h.position.y = THREE.MathUtils.lerp(h.position.y, fx.current.y + Math.sin(t * 0.9) * 0.05, ks);
      h.rotation.y = THREE.MathUtils.lerp(h.rotation.y, q.pose?.yaw ?? 0, ks);
      h.rotation.z = THREE.MathUtils.lerp(h.rotation.z, (q.pose?.pitch ?? 0) + Math.sin(t * 0.6) * 0.012, ks);
    }
    // kontrol kamera halus (tombol & keyboard)
    const c = ctl.current;
    const pe = pend.current;
    if (!c) return;
    const kk = 1 - Math.exp(-dt * 9);
    if (pe.reset) {
      camera.position.lerp(homeRef.current, kk);
      c.target.lerp(vx.set(0, tYRef.current, 0), kk);
      if (camera.position.distanceTo(homeRef.current) < 0.02) pe.reset = false;
    }
    if (Math.abs(pe.zoom) > 1e-3 || Math.abs(pe.th) > 1e-3 || Math.abs(pe.ph) > 1e-3) {
      off.copy(camera.position).sub(c.target);
      sph.setFromVector3(off);
      const dz = pe.zoom * kk, dth = pe.th * kk, dph = pe.ph * kk;
      pe.zoom -= dz; pe.th -= dth; pe.ph -= dph;
      sph.radius = THREE.MathUtils.clamp(sph.radius * Math.exp(dz), 1.6, 26);
      sph.theta += dth;
      sph.phi = THREE.MathUtils.clamp(sph.phi + dph, 0.08, Math.PI - 0.08);
      off.setFromSpherical(sph);
      camera.position.copy(c.target).add(off);
    }
    if (Math.abs(pe.px) > 1e-3 || Math.abs(pe.py) > 1e-3) {
      const dx = pe.px * kk, dy = pe.py * kk;
      pe.px -= dx; pe.py -= dy;
      vx.setFromMatrixColumn(camera.matrix, 0).multiplyScalar(dx);
      vy.setFromMatrixColumn(camera.matrix, 1).multiplyScalar(dy);
      camera.position.add(vx).add(vy);
      c.target.add(vx).add(vy);
    }
  });

  const pick = (e: ThreeEvent<MouseEvent>) => {
    const q = pr.current;
    if (!q.onSelect || q.pickMesh === false || e.delta > 6) return;
    const o = e.object;
    const ud = o.userData;
    if (!o.visible || !ud.part || !PART_IDS.has(ud.part)) return;
    if (!!q.internal !== !!ud.organ) return;
    e.stopPropagation();
    q.onSelect(ud.part);
  };

  const points = useMemo(() => {
    const o: Record<string, Pt> = {};
    for (const [k, a] of Object.entries(fish.anchors)) o['h:' + k] = a;
    for (const m of measureData(sp)) o['m:' + m.id] = { pos: new THREE.Vector3((m.a[0] + m.c[0]) / 2, (m.a[1] + m.c[1]) / 2, m.a[2]), still: true };
    return o;
  }, [fish, sp]);
  const custom = useMemo(() => {
    if (!p.custom) return null;
    const box = new THREE.Box3().setFromObject(p.custom);
    const sz = box.getSize(new THREE.Vector3());
    const ct = box.getCenter(new THREE.Vector3());
    const s = 4.6 / Math.max(sz.x, sz.y, sz.z, 0.001);
    return { s, pos: ct.multiplyScalar(-s) };
  }, [p.custom]);

  return (
    <>
      <hemisphereLight args={['#cfefff', '#0a2a5e', 0.75]} />
      <directionalLight position={[3, 7, 6]} intensity={1.9} />
      <directionalLight position={[-5, 1, 4]} intensity={0.7} color="#8fdcff" />
      <directionalLight position={[-1, 3, -7]} intensity={1.3} color="#6fd0ff" />
      <group ref={holder}>
        {custom && p.custom ? (
          <group scale={custom.s} position={custom.pos}><primitive object={p.custom} /></group>
        ) : (
          <>
            <primitive
              object={fish.group}
              onClick={pick}
              onPointerOver={(e: ThreeEvent<PointerEvent>) => { if (pr.current.onSelect && pr.current.pickMesh !== false && e.object.userData.part && !!pr.current.internal === !!e.object.userData.organ) gl.domElement.style.cursor = 'pointer'; }}
              onPointerOut={() => { gl.domElement.style.cursor = ''; }}
            />
            <Projector fish={fish} els={p.els} points={points} />
            {p.sim && <SimLayer fish={fish} sim={p.sim} fx={fx} />}
            {p.measure && <Measures data={measureData(sp)} />}
          </>
        )}
      </group>
      <Plankton />
      <OrbitControls
        ref={ctl}
        makeDefault
        enableDamping
        dampingFactor={0.09}
        minDistance={1.6}
        maxDistance={26}
        autoRotate={!!p.autoRotate}
        autoRotateSpeed={1.8}
        onStart={() => { pend.current.reset = false; }}
        mouseButtons={p.panMode ? { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE } : { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }}
        touches={p.panMode ? { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE } : { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
      />
    </>
  );
}

function Plankton() {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const n = 160;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([(Math.random() - 0.5) * 16, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 10 - 1], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    return g;
  }, []);
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.position.y += dt * 0.05;
    if (ref.current.position.y > 1) ref.current.position.y = -1;
    ref.current.rotation.y += dt * 0.01;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.045} color="#bfefff" transparent opacity={0.5} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Panggung 3D interaktif: putar, zoom, geser dengan mouse, sentuhan, maupun keyboard. */
export default function FishStage(props: StageProps) {
  const inner = useRef<StageApi | null>(null);
  const api = props.apiRef ?? inner;
  const [ok] = useState(webglOK);
  const sp = speciesById(props.speciesId);
  const cam = sp.morph.cam;
  const els = useRef<Record<string, HTMLElement | null>>({});
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(900);
  useEffect(() => {
    if (!wrap.current) return;
    const ro = new ResizeObserver((e) => setW(e[0].contentRect.width));
    ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);
  const mode = props.custom ? 'none' : props.hotspots ?? 'none';
  const ids = mode !== 'none' && props.hotspotIds ? props.hotspotIds.filter((id) => !sp.absent[id]) : [];
  const k = w < 560 ? 0.55 : w < 760 ? 0.75 : 1;
  const meas = props.measure && !props.custom ? measureData(sp) : [];
  const onKeyDown = (e: React.KeyboardEvent) => {
    const a = api.current;
    if (!a) return;
    const k = e.key;
    // biarkan tombol label/hotspot menangani Spasi & Enter sendiri
    if (e.target !== e.currentTarget && (k === ' ' || k === 'Enter')) return;
    let used = true;
    if (k === 'ArrowLeft') a.rotate(-0.3, 0);
    else if (k === 'ArrowRight') a.rotate(0.3, 0);
    else if (k === 'ArrowUp') a.rotate(0, -0.2);
    else if (k === 'ArrowDown') a.rotate(0, 0.2);
    else if (k === '+' || k === '=') a.zoom(0.8);
    else if (k === '-' || k === '_') a.zoom(1.25);
    else if (k === 'a' || k === 'A') a.pan(-0.4, 0);
    else if (k === 'd' || k === 'D') a.pan(0.4, 0);
    else if (k === 'w' || k === 'W') a.pan(0, 0.4);
    else if (k === 's' || k === 'S') a.pan(0, -0.4);
    else if (k === 'r' || k === 'R' || k === '0') a.reset();
    else if (k === ' ') props.onKey?.('auto');
    else if (k === 'l' || k === 'L') props.onKey?.('label');
    else if (k === 't' || k === 'T') props.onKey?.('transparan');
    else if (k === 'c' || k === 'C') props.onKey?.('potong');
    else if (k === 'Escape') props.onKey?.('tutup');
    else used = false;
    if (used) e.preventDefault();
  };
  if (!ok) {
    return (
      <div className={cn('grid place-items-center p-6 text-center text-foam', props.className)}>
        <p>Perangkat atau peramban ini belum mendukung WebGL, sehingga model 3D tidak dapat ditampilkan. Coba gunakan peramban versi terbaru.</p>
      </div>
    );
  }
  return (
    <div
      ref={wrap}
      className={cn('stage relative touch-none outline-none', props.className)}
      tabIndex={0}
      role="application"
      aria-label="Model ikan 3D interaktif. Gunakan tombol panah untuk memutar, plus dan minus untuk zoom, W A S D untuk menggeser, R untuk reset."
      onKeyDown={onKeyDown}
      onPointerDown={(e) => (e.currentTarget as HTMLElement).focus({ preventScroll: true })}
    >
      <Canvas dpr={[1, 1.75]} camera={{ fov: 32, position: cam, near: 0.1, far: 120 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
        <Scene {...props} apiRef={api} els={els} />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
        {ids.map((id, i) => {
          const part = partById(id)!;
          const dx = part.off[0] * k;
          const dy = part.off[1] * k;
          return (
            <div key={id} ref={(el) => { els.current['h:' + id] = el; }} className="absolute top-0 left-0 hidden will-change-transform">
              <div className="hs" data-on={props.selected === id}>
                {mode === 'label' && (
                  <svg className="hs-line" width={Math.abs(dx) + 2} height={Math.abs(dy) + 2} style={{ left: Math.min(0, dx), top: Math.min(0, dy) }} aria-hidden="true">
                    <line x1={dx < 0 ? Math.abs(dx) : 0} y1={dy < 0 ? Math.abs(dy) : 0} x2={dx < 0 ? 0 : Math.abs(dx)} y2={dy < 0 ? 0 : Math.abs(dy)} />
                  </svg>
                )}
                <button type="button" className="hs-dot" aria-label={mode === 'label' ? `Titik ${part.nama}` : `Hotspot ${i + 1}`} tabIndex={mode === 'label' ? -1 : 0} onClick={() => props.onSelect?.(id)} />
                {mode === 'label' && (
                  <button type="button" className="hs-label" aria-pressed={props.selected === id} style={{ transform: `translate(calc(${dx}px - 50%), calc(${dy}px - 50%))` }} onClick={() => props.onSelect?.(id)}>
                    {part.nama}
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {meas.map((x) => (
          <div key={x.id} ref={(el) => { els.current['m:' + x.id] = el; }} className="absolute top-0 left-0 hidden">
            <div className="measure-tag -translate-x-1/2 -translate-y-1/2" style={{ borderColor: x.color }}>{x.nama} <b>{x.val.toFixed(1)} cm</b></div>
          </div>
        ))}
      </div>
    </div>
  );
}
