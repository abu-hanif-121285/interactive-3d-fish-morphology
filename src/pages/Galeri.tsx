import { ArrowLeft, ArrowRight, Baby, Box, Fish, Layers, Lightbulb, MapPin, Rotate3d, Utensils, Wind } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import FishStage from '../components/FishStage';
import { Callout, PageHead, Thumb } from '../components/ui';
import { SPECIES, speciesById } from '../data/species';
import { useApp } from '../lib/app';
import { cn } from '../utils/cn';

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-aqua/25 bg-navy/50 p-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sea text-aqua">{icon}</span>
      <div className="min-w-0"><p className="text-sm font-extrabold text-aqua uppercase">{label}</p><div className="leading-relaxed text-foam">{children}</div></div>
    </div>
  );
}

export default function Galeri() {
  const { param, go, setSpecies } = useApp();
  const [internal, setInternal] = useState(false);
  const [auto, setAuto] = useState(true);
  const sp = param ? speciesById(param) : null;

  if (!sp || sp.id !== param) {
    return (
      <div>
        <PageHead icon={<Fish className="size-8" />} title="Galeri Ikan" sub="Delapan jenis ikan dari air tawar dan laut. Setiap ikan memiliki model 3D sendiri yang dapat diputar, diperbesar, dan dilihat organ dalamnya." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SPECIES.map((s) => (
            <button key={s.id} onClick={() => go('galeri', s.id)} className="glass lift flex flex-col overflow-hidden text-left">
              <span className="block bg-gradient-to-b from-[#2f95f5]/70 to-[#06224f]/60 p-2"><Thumb id={s.id} className="aspect-[52/34] w-full" /></span>
              <span className="flex flex-1 flex-col gap-1 p-3">
                <span className="text-2xl leading-none font-extrabold font-display">{s.nama}</span>
                <span className="text-foam/85 italic">{s.ilmiah}</span>
                <span className="mt-1 flex flex-wrap gap-1.5"><span className="chip">{s.perairan}</span><span className="chip">{s.kelompok.replace('Ikan b', 'B')}</span></span>
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const i = SPECIES.indexOf(sp);
  const prev = SPECIES[(i + SPECIES.length - 1) % SPECIES.length];
  const next = SPECIES[(i + 1) % SPECIES.length];
  return (
    <div>
      <PageHead icon={<Fish className="size-8" />} title={sp.nama} sub={`${sp.ilmiah} · ${sp.inggris}`}>
        <button className="btn" onClick={() => go('galeri')}><ArrowLeft className="size-4" /> Semua ikan</button>
      </PageHead>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <section className="viewer relative overflow-hidden" aria-label={`Model 3D ${sp.nama}`}>
            <FishStage speciesId={sp.id} autoRotate={auto} lift={0.3} internal={internal} cut={internal ? 1 : 0} className="h-[380px] w-full sm:h-[500px]" />
            <div className="absolute inset-x-2 bottom-2 z-40 flex flex-wrap justify-center gap-2">
              <button className="btn min-h-[42px] text-sm" aria-pressed={!internal} onClick={() => setInternal(false)}><Fish className="size-4" /> Eksternal</button>
              <button className="btn min-h-[42px] text-sm" aria-pressed={internal} onClick={() => setInternal(true)}><Layers className="size-4" /> Internal</button>
              <button className="btn min-h-[42px] text-sm" aria-pressed={auto} onClick={() => setAuto((v) => !v)}><Rotate3d className="size-4" /> Putar otomatis</button>
            </div>
          </section>
          <button className="btn btn-sun w-full" onClick={() => { setSpecies(sp.id); go('eksplorasi'); }}><Box className="size-5" /> Jelajahi anatomi {sp.nama.toLowerCase()} di Eksplorasi 3D</button>
          <div className="flex gap-2 overflow-x-auto pb-1 thin-scroll" aria-label="Ikan lainnya">
            {SPECIES.map((s) => (
              <button key={s.id} onClick={() => go('galeri', s.id)} aria-current={s.id === sp.id} className={cn('shrink-0 rounded-2xl border p-1 transition', s.id === sp.id ? 'border-sun bg-sun/15' : 'border-aqua/30 bg-navy/60 hover:border-aqua')}>
                <Thumb id={s.id} className="h-14 w-24" />
                <span className="block text-center text-xs font-bold">{s.nama.replace('Ikan ', '')}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="glass min-w-0 space-y-2.5 p-4">
          <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
            {[['Kelas', sp.kelas], ['Ordo', sp.ordo], ['Famili', sp.famili], ['Panjang umum', `± ${sp.panjangCm} cm`]].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-aqua/25 bg-navy/50 p-2"><dt className="text-foam/75">{k}</dt><dd className="font-extrabold break-words">{v}</dd></div>
            ))}
          </dl>
          <Row icon={<MapPin className="size-5" />} label="Habitat"><b>{sp.perairan}.</b> {sp.habitat}</Row>
          <Row icon={<Fish className="size-5" />} label="Karakteristik tubuh">
            <p className="mb-1">Bentuk tubuh: <b>{sp.bentuk}</b></p>
            <ul className="list-disc space-y-0.5 pl-5">{sp.karakter.map((k) => <li key={k}>{k}</li>)}</ul>
          </Row>
          <Row icon={<Utensils className="size-5" />} label="Jenis makanan">{sp.makanan}</Row>
          <Row icon={<Wind className="size-5" />} label="Sistem pernapasan">{sp.napas}</Row>
          <Row icon={<Baby className="size-5" />} label="Cara berkembang biak">{sp.biak}</Row>
          <Callout tone="sun" title="Fakta menarik"><span className="inline-flex gap-1.5"><Lightbulb className="mt-0.5 size-4 shrink-0 text-sun" />{sp.fakta}</span></Callout>
          <div className="flex justify-between gap-2 pt-1">
            <button className="btn text-sm" onClick={() => go('galeri', prev.id)}><ArrowLeft className="size-4" /> {prev.nama}</button>
            <button className="btn text-sm" onClick={() => go('galeri', next.id)}>{next.nama} <ArrowRight className="size-4" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
