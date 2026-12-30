import { Camera, Download, FlaskConical, RotateCcw, Rotate3d, Ruler, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import FishStage, { type StageApi } from '../components/FishStage';
import { PageHead, SpeciesSelect } from '../components/ui';
import { partById } from '../data/parts';
import { speciesById } from '../data/species';
import { useApp } from '../lib/app';

const LAYERS: [string, string][] = [
  ['kulit', 'Kulit, sisik & kepala'], ['sirip', 'Sirip'], ['rangka', 'Tulang belakang'], ['saraf', 'Otak & saraf'], ['napas', 'Insang'],
  ['darah', 'Jantung & pembuluh'], ['cerna', 'Saluran pencernaan'], ['repro', 'Ginjal & gonad'], ['apung', 'Gelembung renang'],
];
const ALL = Object.fromEntries(LAYERS.map(([k]) => [k, true]));

function save(blob: Blob | string, name: string) {
  const a = document.createElement('a');
  const url = typeof blob === 'string' ? blob : URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof blob !== 'string') setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function Lab() {
  const { species, setSpecies } = useApp();
  const sp = speciesById(species);
  const api = useRef<StageApi | null>(null);
  const [layers, setLayers] = useState<Record<string, boolean>>(ALL);
  const [opacity, setOpacity] = useState(1);
  const [cut, setCut] = useState(0);
  const [swim, setSwim] = useState(1);
  const [measure, setMeasure] = useState(false);
  const [auto, setAuto] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [custom, setCustom] = useState<THREE.Object3D | null>(null);
  const [msg, setMsg] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const inside = opacity < 0.9 || cut > 0.04 || !layers.kulit;

  const preset = (p: 'utuh' | 'sinar' | 'organ' | 'potong') => {
    setLayers(p === 'organ' ? { ...ALL, kulit: false, sirip: false } : ALL);
    setOpacity(p === 'sinar' ? 0.18 : 1);
    setCut(p === 'potong' ? 1 : 0);
    setSel(null);
  };
  const exportGLB = async () => {
    try {
      setMsg('Menyiapkan berkas GLB…');
      const blob = await api.current!.exportGLB();
      save(blob, `${custom ? 'model' : sp.id}-morfologi-pisces.glb`);
      setMsg(`Model diekspor (${(blob.size / 1024).toFixed(0)} KB). Animasi renang dan potongan tidak ikut diekspor.`);
    } catch {
      setMsg('Ekspor gagal. Coba ulangi.');
    }
  };
  const load = (f: File | undefined) => {
    if (!f) return;
    setMsg(`Memuat ${f.name}…`);
    f.arrayBuffer().then((buf) =>
      new GLTFLoader().parse(buf, '', (g) => { setCustom(g.scene); setMsg(`${f.name} dimuat. Model dapat diputar, diperbesar, dan digeser.`); }, () => setMsg('Berkas tidak dapat dibaca. Gunakan GLB/GLTF tanpa kompresi Draco.'))
    );
  };

  return (
    <div>
      <PageHead icon={<FlaskConical className="size-8" />} title="Laboratorium 3D" sub="Bedah model secara virtual: buka-tutup lapisan tubuh, atur transparansi dan potongan, ukur morfometri, lalu simpan gambar atau model GLB." />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="viewer relative overflow-hidden" aria-label="Meja laboratorium 3D">
          <FishStage speciesId={species} internal={inside} cut={cut} opacity={opacity} swim={swim} layers={layers} measure={measure && !custom} autoRotate={auto} selected={sel} onSelect={(id) => setSel((s) => (s === id ? null : id))} custom={custom} lift={0.3} apiRef={api} onKey={(a) => { if (a === 'auto') setAuto((v) => !v); if (a === 'tutup') setSel(null); }} className="h-[440px] w-full sm:h-[600px]" />
          <div className="pointer-events-none absolute top-3 left-3 z-40 flex flex-wrap gap-2">
            <span className="rounded-full bg-abyss/75 px-3 py-1 text-sm font-bold">{custom ? 'Model GLB kustom' : `${sp.nama} · ± ${sp.panjangCm} cm`}</span>
            {sel && <span className="pop-in rounded-full bg-sun px-3 py-1 text-sm font-extrabold text-[#3b2500]">{partById(sel)?.nama}</span>}
          </div>
          <div className="absolute inset-x-2 bottom-2 z-40 flex flex-wrap justify-center gap-2">
            <button className="btn min-h-[42px] text-sm" aria-pressed={auto} onClick={() => setAuto((v) => !v)}><Rotate3d className="size-4" /> Putar</button>
            <button className="btn min-h-[42px] text-sm" aria-pressed={measure} disabled={!!custom} onClick={() => setMeasure((v) => !v)}><Ruler className="size-4" /> Ukur morfometri</button>
            <button className="btn min-h-[42px] text-sm" onClick={() => api.current?.reset()}><RotateCcw className="size-4" /> Reset kamera</button>
          </div>
        </section>

        <aside className="glass space-y-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xl font-extrabold">Spesimen</h3>
            <SpeciesSelect value={species} onChange={(id) => { setSpecies(id); setSel(null); }} />
          </div>
          <div>
            <p className="mb-1 font-extrabold text-aqua">Tampilan cepat</p>
            <div className="grid grid-cols-2 gap-1.5">
              <button className="btn min-h-[40px] text-sm" onClick={() => preset('utuh')}>Utuh</button>
              <button className="btn min-h-[40px] text-sm" onClick={() => preset('potong')}>Potongan</button>
              <button className="btn min-h-[40px] text-sm" onClick={() => preset('sinar')}>Sinar-X</button>
              <button className="btn min-h-[40px] text-sm" onClick={() => preset('organ')}>Hanya organ</button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-bold">Transparansi tubuh <span className="float-right text-sun">{Math.round((1 - opacity) * 100)}%</span>
              <input type="range" min={0} max={0.9} step={0.01} value={1 - opacity} onChange={(e) => setOpacity(1 - +e.target.value)} />
            </label>
            <label className="block text-sm font-bold">Bukaan potongan <span className="float-right text-sun">{Math.round(cut * 100)}%</span>
              <input type="range" min={0} max={1} step={0.01} value={cut} onChange={(e) => setCut(+e.target.value)} />
            </label>
            <label className="block text-sm font-bold">Gerak renang <span className="float-right text-sun">{Math.round(swim * 100)}%</span>
              <input type="range" min={0} max={1.8} step={0.05} value={swim} onChange={(e) => setSwim(+e.target.value)} />
            </label>
          </div>
          <fieldset>
            <legend className="mb-1 font-extrabold text-aqua">Lapisan tubuh</legend>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {LAYERS.map(([k, label]) => (
                <label key={k} className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-aqua/25 bg-navy/50 px-3 text-sm font-bold">
                  <input type="checkbox" className="size-5 accent-[#35d6ff]" checked={layers[k]} onChange={(e) => setLayers((l) => ({ ...l, [k]: e.target.checked }))} />
                  {label}
                </label>
              ))}
            </div>
            {!inside && <p className="mt-1 text-xs text-foam/80">Organ dalam terlihat bila tubuh dibuat transparan, dipotong, atau lapisan kulit dimatikan.</p>}
          </fieldset>
          <div>
            <p className="mb-1 font-extrabold text-aqua">Simpan & muat</p>
            <div className="grid grid-cols-2 gap-1.5">
              <button className="btn min-h-[42px] text-sm" onClick={() => { const u = api.current?.screenshot(); if (u) { save(u, `${sp.id}-morfologi-pisces.png`); setMsg('Tangkapan layar disimpan sebagai PNG.'); } }}><Camera className="size-4" /> Gambar PNG</button>
              <button className="btn min-h-[42px] text-sm" onClick={exportGLB}><Download className="size-4" /> Model GLB</button>
              <button className="btn min-h-[42px] text-sm" onClick={() => file.current?.click()}><Upload className="size-4" /> Muat GLB</button>
              <button className="btn min-h-[42px] text-sm" disabled={!custom} onClick={() => { setCustom(null); setMsg('Kembali ke model bawaan.'); }}><Trash2 className="size-4" /> Lepas GLB</button>
            </div>
            <input ref={file} type="file" accept=".glb,.gltf,model/gltf-binary" className="sr-only" tabIndex={-1} aria-label="Pilih berkas GLB" onChange={(e) => { load(e.target.files?.[0]); e.target.value = ''; }} />
            <p className="mt-1.5 min-h-5 text-sm text-foam" role="status">{msg}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
