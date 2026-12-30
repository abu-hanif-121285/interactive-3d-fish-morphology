import { BookOpen, ChevronLeft, ChevronRight, Cog, Eye, EyeOff, Fish, Layers, Lightbulb, MonitorPlay, Move, Rotate3d, RotateCcw, Scissors, ScanEye, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { partById, partsOf, type PartGroup } from '../data/parts';
import { speciesById } from '../data/species';
import { useApp } from '../lib/app';
import { cn } from '../utils/cn';
import FishStage, { type StageApi } from './FishStage';
import { Callout, PartImg, SpeciesSelect } from './ui';

function Tool({ icon, label, onClick, pressed }: { icon: ReactNode; label: string; onClick: () => void; pressed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      title={label}
      className={cn(
        'flex min-h-[50px] min-w-[62px] shrink-0 flex-col sm:min-h-[56px] items-center justify-center gap-0.5 rounded-2xl px-2 text-[0.7rem] leading-tight font-bold transition',
        pressed ? 'bg-gradient-to-b from-[#6fe6ff] to-[#159fef] text-[#032049] shadow-[0_0_18px_rgba(70,210,255,.6)]' : 'text-white hover:bg-white/15'
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

/** Penjelajah anatomi 3D: tab eksternal/internal, hotspot, panel info, dan kontrol model. */
export default function Explorer({ compact = false, initialPart }: { compact?: boolean; initialPart?: string | null }) {
  const { species, setSpecies, go } = useApp();
  const sp = speciesById(species);
  const init = partById(initialPart ?? null);
  const [mode, setMode] = useState<PartGroup>(init?.group ?? 'eksternal');
  const [transparan, setTransparan] = useState(false);
  const [potong, setPotong] = useState(init?.group === 'internal');
  const [labels, setLabels] = useState(() => window.innerWidth >= 640);
  const [auto, setAuto] = useState(false);
  const [geser, setGeser] = useState(false);
  const [sel, setSel] = useState<string | null>(init?.id ?? null);
  const api = useRef<StageApi | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const list = partsOf(mode);
  const part = partById(sel);
  const internal = mode === 'internal';

  const switchMode = (m: PartGroup) => {
    setMode(m);
    setSel(null);
    setPotong(m === 'internal');
    setTransparan(false);
  };
  const togglePotong = () => {
    if (potong) {
      setPotong(false);
      if (internal) setTransparan(true);
    } else {
      setPotong(true);
      setTransparan(false);
      if (!internal) { setMode('internal'); setSel(null); }
    }
  };
  const toggleTransparan = () => {
    if (transparan) {
      setTransparan(false);
      if (internal) setPotong(true);
    } else {
      setTransparan(true);
      setPotong(false);
    }
  };
  const pick = (id: string) => setSel((s) => (s === id ? null : id));
  const step = (d: number) => {
    const i = list.findIndex((p) => p.id === sel);
    setSel(list[(i + d + list.length) % list.length].id);
  };
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    if (sel && window.innerWidth < 1024) panel.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [sel]);

  const absent = part ? sp.absent[part.id] : undefined;
  const note = part ? sp.notes[part.id] : undefined;
  const stageH = compact ? 'h-[450px] sm:h-[480px]' : 'h-[470px] sm:h-[560px] xl:h-[620px]';

  return (
    <section className="viewer overflow-hidden" aria-label="Penjelajah anatomi ikan 3D">
      <div className="flex flex-wrap items-center gap-2 p-3 pb-2">
        <div role="tablist" aria-label="Mode anatomi" className="flex flex-wrap gap-2">
          <button role="tab" aria-selected={!internal} className="btn text-sm sm:text-base" onClick={() => switchMode('eksternal')}>
            <Fish className="size-5" /> Anatomi Eksternal
          </button>
          <button role="tab" aria-selected={internal} className="btn text-sm sm:text-base" onClick={() => switchMode('internal')}>
            <Layers className="size-5" /> Anatomi Internal
          </button>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-sm text-foam/80 italic sm:inline">{sp.ilmiah}</span>
          <SpeciesSelect value={species} onChange={(id) => { setSpecies(id); setSel(null); }} />
        </div>
      </div>

      <p className="hidden px-4 text-xs text-foam/80 md:block">Seret untuk memutar · gulir/cubit untuk zoom · klik kanan/dua jari untuk menggeser · klik titik untuk info · keyboard: ← → ↑ ↓ + − R</p>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="relative min-w-0">
          <FishStage
            speciesId={species}
            internal={internal}
            cut={potong ? 1 : 0}
            opacity={transparan ? 0.2 : 1}
            selected={sel}
            onSelect={pick}
            hotspots={labels ? 'label' : 'dot'}
            hotspotIds={list.map((p) => p.id)}
            autoRotate={auto}
            panMode={geser}
            apiRef={api}
            lift={0.45}
            onKey={(a) => {
              if (a === 'auto') setAuto((v) => !v);
              else if (a === 'label') setLabels((v) => !v);
              else if (a === 'transparan') toggleTransparan();
              else if (a === 'potong') togglePotong();
              else setSel(null);
            }}
            className={cn('w-full', stageH)}
          />
          <div className="absolute inset-x-2 bottom-2 z-40 flex justify-center">
            <div className="thin-scroll grid max-w-full grid-cols-4 gap-0.5 overflow-x-auto rounded-[22px] sm:flex border border-aqua/50 bg-abyss/75 p-1 shadow-[0_8px_30px_rgba(0,8,40,.6)] backdrop-blur-md" role="toolbar" aria-label="Kontrol model 3D">
              <Tool icon={<Rotate3d className="size-6" />} label="Putar 360°" pressed={auto} onClick={() => setAuto((v) => !v)} />
              <Tool icon={<ZoomIn className="size-6" />} label="Zoom +" onClick={() => api.current?.zoom(0.78)} />
              <Tool icon={<ZoomOut className="size-6" />} label="Zoom −" onClick={() => api.current?.zoom(1.28)} />
              <Tool icon={<Move className="size-6" />} label="Geser" pressed={geser} onClick={() => setGeser((v) => !v)} />
              <Tool icon={<ScanEye className="size-6" />} label="Transparan" pressed={transparan} onClick={toggleTransparan} />
              <Tool icon={<Scissors className="size-6" />} label="Potongan" pressed={potong} onClick={togglePotong} />
              <Tool icon={labels ? <EyeOff className="size-6" /> : <Eye className="size-6" />} label={labels ? 'Sembunyikan Label' : 'Tampilkan Label'} onClick={() => setLabels((v) => !v)} />
              <Tool icon={<RotateCcw className="size-6" />} label="Reset" onClick={() => { api.current?.reset(); setAuto(false); setGeser(false); }} />
            </div>
          </div>
        </div>

        <aside ref={panel} className={cn('min-w-0 p-3 pt-1 lg:pl-0', !compact && 'lg:max-h-[620px]', compact && 'lg:max-h-[480px]', 'lg:overflow-y-auto thin-scroll')}>
          {part ? (
            <div key={part.id} className="glass pop-in p-3">
              <div className="mb-2 flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <span className="chip">{part.sistem}</span>
                  <h3 className="mt-1 text-2xl leading-tight font-extrabold">{part.nama}</h3>
                  <p className="text-sm text-foam/80 italic">{part.istilah}</p>
                </div>
                <button className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-white/80 bg-navy hover:bg-sea" onClick={() => setSel(null)} aria-label="Tutup panel informasi">
                  <X className="size-5" />
                </button>
              </div>
              <div className="relative mb-3 overflow-hidden rounded-2xl border border-aqua/40 bg-gradient-to-b from-sea/60 to-navy/80">
                <PartImg species={species} part={part.id} className="aspect-[44/27] w-full" />
                <span className="absolute bottom-1.5 left-2 rounded-full bg-abyss/70 px-2 text-[0.7rem] text-foam">
                  {absent ? 'Contoh pada ikan nila' : `${part.nama} · ${sp.nama}`}
                </span>
              </div>
              <div className="space-y-2.5">
                {absent && <Callout tone="coral" title={`Tidak ada pada ${sp.nama.toLowerCase()}`}>{absent}</Callout>}
                <div>
                  <p className="mb-0.5 flex items-center gap-1.5 font-extrabold text-aqua"><Cog className="size-4" /> Fungsi</p>
                  <p className="leading-relaxed text-foam">{part.fungsi}</p>
                </div>
                <div>
                  <p className="mb-0.5 flex items-center gap-1.5 font-extrabold text-aqua"><BookOpen className="size-4" /> Penjelasan</p>
                  <p className="leading-relaxed text-foam">{part.penjelasan}</p>
                </div>
                {note && <Callout title={`Pada ${sp.nama.toLowerCase()}`}>{note}</Callout>}
                <Callout tone="sun" title="Tahukah kamu?"><span className="inline-flex gap-1.5"><Lightbulb className="mt-0.5 size-4 shrink-0 text-sun" />{part.fakta}</span></Callout>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {part.sim && (
                  <button className="btn btn-sun flex-1 text-sm" onClick={() => go('simulasi', part.sim)}>
                    <MonitorPlay className="size-4" /> Lihat simulasi
                  </button>
                )}
                <button className="btn flex-1 text-sm" onClick={() => go('materi', part.materi)}>
                  <BookOpen className="size-4" /> Materi
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <button className="btn px-3 text-sm" onClick={() => step(-1)}><ChevronLeft className="size-4" /> Sebelumnya</button>
                <span className="text-xs text-foam/70">{list.findIndex((p) => p.id === sel) + 1} / {list.length}</span>
                <button className="btn px-3 text-sm" onClick={() => step(1)}>Berikutnya <ChevronRight className="size-4" /></button>
              </div>
            </div>
          ) : (
            <div className="glass-soft p-3">
              <h3 className="text-lg font-extrabold">Pilih bagian tubuh</h3>
              <p className="mb-2 text-sm text-foam/80">
                {internal ? 'Organ dalam' : 'Bagian luar'} {sp.nama.toLowerCase()} — sentuh titik pada model atau pilih dari daftar.
              </p>
              <div className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
                {list.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => pick(p.id)}
                    className={cn('flex min-h-[40px] items-center gap-2 rounded-xl border border-aqua/30 bg-navy/60 px-3 py-1 text-left text-sm font-bold transition hover:border-aqua hover:bg-sea/70 lg:min-h-[34px]', sp.absent[p.id] && 'border-dashed opacity-70')}
                  >
                    <span className="size-2.5 shrink-0 rounded-full bg-aqua shadow-[0_0_8px_#35d6ff]" />
                    <span className="flex-1">{p.nama}</span>
                    {sp.absent[p.id] && <span className="text-[0.68rem] font-normal text-coral">tidak ada</span>}
                    <ChevronRight className="hidden size-4 text-aqua lg:block" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
