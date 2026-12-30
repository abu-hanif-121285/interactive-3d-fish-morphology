import { ArrowLeft, ArrowRight, BookOpen, Box, Check, ChevronRight, Fish, Gamepad2, HeartPulse, Layers, Network, Sparkles, Waves, X, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import dasar from '../assets/hab-dasar.jpg';
import karang from '../assets/hab-karang.jpg';
import lepas from '../assets/hab-lepas.jpg';
import tawar from '../assets/hab-tawar.jpg';
import FishStage from '../components/FishStage';
import { Callout, PageHead, PartImg, Thumb } from '../components/ui';
import { LESSONS, lessonById, type Lesson } from '../data/lessons';
import { PARTS, partById } from '../data/parts';
import { SPECIES, speciesById } from '../data/species';
import { useApp } from '../lib/app';
import { useSideView } from '../three/snapshot';
import { cn } from '../utils/cn';

export const LESSON_ICON: Record<string, LucideIcon> = { pengenalan: BookOpen, struktur: Fish, organ: HeartPulse, perbedaan: Layers, habitat: Waves, klasifikasi: Network };

function readDone(): string[] {
  try { return JSON.parse(localStorage.getItem('mp3d-baca') || '[]'); } catch { return []; }
}

/* ── A: kartu ciri ── */
const CIRI = [
  ['Hidup di air', 'Seluruh daur hidupnya berlangsung di air tawar, payau, atau laut.'],
  ['Bernapas dengan insang', 'Insang menyerap oksigen yang terlarut di dalam air.'],
  ['Bergerak dengan sirip', 'Sirip dan otot tubuh menghasilkan dorongan dan kemudi.'],
  ['Bersisik dan berlendir', 'Kulit umumnya tertutup sisik serta lendir pelindung.'],
  ['Berdarah dingin', 'Poikiloterm: suhu tubuh mengikuti suhu lingkungan.'],
  ['Jantung dua ruang', 'Satu serambi dan satu bilik dengan peredaran darah tunggal.'],
  ['Memiliki gurat sisi', 'Indra khusus untuk merasakan getaran dan tekanan air.'],
  ['Umumnya bertelur', 'Sebagian besar ovipar dengan pembuahan di luar tubuh.'],
];
function WidgetCiri() {
  const [open, setOpen] = useState<number[]>([]);
  return (
    <div>
      <p className="mb-2 text-sm text-foam/85">Ketuk kartu untuk membuka penjelasan. {open.length} dari {CIRI.length} ciri dibuka.</p>
      <div className="grid grid-cols-2 gap-2">
        {CIRI.map(([t, d], i) => {
          const on = open.includes(i);
          return (
            <button key={t} aria-expanded={on} onClick={() => setOpen((o) => (on ? o.filter((x) => x !== i) : [...o, i]))}
              className={cn('min-h-[92px] rounded-2xl border p-2.5 text-left transition', on ? 'border-sun bg-sun/15' : 'border-aqua/35 bg-navy/60 hover:border-aqua')}>
              <span className="flex items-center gap-2 font-extrabold"><span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-sm', on ? 'bg-sun text-[#3b2500]' : 'bg-sea')}>{i + 1}</span>{t}</span>
              <span className={cn('mt-1 block text-sm leading-snug text-foam', !on && 'opacity-0')}>{d}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── B: tiga bagian tubuh ── */
const REG = [
  { id: 'kepala', nama: 'Kepala (caput)', d: 'Dari ujung moncong sampai tepi belakang operkulum. Di sini terdapat alat indra utama dan pintu masuk makanan serta air.', parts: ['mata', 'mulut', 'lubang-hidung', 'operkulum'], c: 'rgba(255,201,60,.32)' },
  { id: 'badan', nama: 'Badan (truncus)', d: 'Dari belakang operkulum sampai anus. Badan melindungi rongga tubuh berisi organ dalam.', parts: ['sisik', 'gurat-sisi', 'sirip-punggung', 'sirip-dada', 'sirip-perut'], c: 'rgba(53,214,255,.3)' },
  { id: 'ekor', nama: 'Ekor (cauda)', d: 'Dari anus sampai ujung sirip ekor. Otot ekor yang kuat menjadi penggerak utama.', parts: ['sirip-dubur', 'sirip-ekor'], c: 'rgba(255,122,122,.32)' },
];
function WidgetRegion({ species }: { species: string }) {
  const { go } = useApp();
  const v = useSideView(species, false);
  const [r, setR] = useState(0);
  const cuts = v ? [0, v.headX, v.trunkX, 100] : [0, 30, 68, 100];
  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl border border-aqua/40 bg-gradient-to-b from-sea/70 to-navy/90">
        {v ? <img src={v.url} alt="Tampak samping ikan" className="block w-full" draggable={false} /> : <div className="shimmer aspect-[16/9]" />}
        {REG.map((x, i) => (
          <button key={x.id} onClick={() => setR(i)} aria-pressed={r === i} aria-label={x.nama}
            style={{ left: `${cuts[i]}%`, width: `${cuts[i + 1] - cuts[i]}%`, background: r === i ? x.c : 'transparent' }}
            className="absolute inset-y-0 border-x border-dashed border-white/50 transition hover:bg-white/10">
            <span className={cn('absolute top-2 left-1/2 -translate-x-1/2 rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap', r === i ? 'bg-white text-navy' : 'bg-abyss/75 text-white')}>{x.nama.split(' ')[0]}</span>
          </button>
        ))}
      </div>
      <div key={r} className="pop-in mt-2 rounded-2xl border border-aqua/30 bg-navy/60 p-3">
        <p className="text-lg font-extrabold">{REG[r].nama}</p>
        <p className="text-foam">{REG[r].d}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {REG[r].parts.map((id) => (
            <button key={id} className="btn min-h-[38px] px-3 text-sm" onClick={() => go('eksplorasi', id)}>{partById(id)!.nama} <ChevronRight className="size-4" /></button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── C: organ per sistem ── */
function WidgetOrgan({ species }: { species: string }) {
  const { go } = useApp();
  const sistem = Array.from(new Set(PARTS.map((p) => p.sistem)));
  const [s, setS] = useState(sistem[1]);
  const list = PARTS.filter((p) => p.sistem === s);
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Saring menurut sistem organ">
        {sistem.map((x) => <button key={x} aria-pressed={s === x} onClick={() => setS(x)} className="btn min-h-[38px] px-3 text-xs sm:text-sm">{x}</button>)}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {list.map((p) => (
          <button key={p.id} onClick={() => go('eksplorasi', p.id)} className="lift flex gap-2 rounded-2xl border border-aqua/30 bg-navy/60 p-2 text-left">
            <PartImg species={species} part={p.id} className="h-20 w-28 shrink-0 rounded-xl bg-sea/50" />
            <span className="min-w-0"><span className="block font-extrabold">{p.nama}</span><span className="block text-sm leading-snug text-foam/90">{p.fungsi}</span></span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── D: pembanding eksternal/internal ── */
function WidgetCompare({ species }: { species: string }) {
  const a = useSideView(species, false);
  const b = useSideView(species, true);
  const [x, setX] = useState(52);
  const rows = [['Letak', 'Permukaan luar tubuh', 'Di dalam rongga tubuh'], ['Cara mengamati', 'Langsung, tanpa membedah', 'Pembedahan / potongan 3D'], ['Contoh', 'Sirip, sisik, operkulum, mata', 'Insang, jantung, usus, ginjal'], ['Peran utama', 'Gerak, perlindungan, indra', 'Napas, edar, cerna, ekskresi']];
  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl border border-aqua/40 bg-gradient-to-b from-sea/70 to-navy/90 select-none">
        {a && b ? (
          <>
            <img src={a.url} alt="Anatomi eksternal" className="block w-full" draggable={false} />
            <img src={b.url} alt="Anatomi internal" className="absolute inset-0 block w-full" style={{ clipPath: `inset(0 0 0 ${x}%)` }} draggable={false} />
            <div className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white shadow-[0_0_12px_#fff]" style={{ left: `${x}%` }} />
            <span className="absolute top-2 left-2 rounded-full bg-abyss/75 px-2.5 py-0.5 text-xs font-extrabold">Eksternal</span>
            <span className="absolute top-2 right-2 rounded-full bg-abyss/75 px-2.5 py-0.5 text-xs font-extrabold">Internal</span>
          </>
        ) : <div className="shimmer aspect-[16/9]" />}
      </div>
      <label className="mt-1 block text-sm text-foam/85">Geser pembanding
        <input type="range" min={0} max={100} value={x} onChange={(e) => setX(+e.target.value)} aria-label="Geser untuk membandingkan anatomi eksternal dan internal" />
      </label>
      <div className="mt-1 overflow-x-auto rounded-2xl border border-aqua/30">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead className="bg-sea/60"><tr><th className="p-2">Aspek</th><th className="p-2">Eksternal</th><th className="p-2">Internal</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r[0]} className="border-t border-aqua/20 bg-navy/50"><th className="p-2 font-extrabold">{r[0]}</th><td className="p-2">{r[1]}</td><td className="p-2">{r[2]}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

/* ── E: habitat ── */
const HAB = [
  { id: 'tawar', nama: 'Air tawar', img: tawar, ikan: ['mas', 'nila', 'lele', 'gurami'], d: 'Sungai, danau, dan rawa. Kadar oksigen dapat rendah dan airnya sering keruh.', adapt: ['Sungut peraba untuk mencari makan di air keruh (lele, mas).', 'Labirin atau organ arboresen untuk mengambil udara (gurami, lele).', 'Ginjal membuang banyak urine encer.'] },
  { id: 'karang', nama: 'Terumbu karang', img: karang, ikan: ['badut', 'hiu'], d: 'Perairan dangkal, jernih, dan penuh celah tempat berlindung.', adapt: ['Tubuh pipih tegak dan sirip membulat untuk bermanuver lincah.', 'Warna cerah sebagai tanda pengenal dan peringatan.', 'Lendir khusus ikan badut menahan sengatan anemon.'] },
  { id: 'lepas', nama: 'Laut lepas', img: lepas, ikan: ['tuna'], d: 'Kolom air terbuka yang luas tanpa tempat bersembunyi.', adapt: ['Tubuh torpedo dan ekor bulan sabit untuk berenang cepat.', 'Punggung gelap dan perut terang sebagai penyamaran (countershading).', 'Ventilasi ram: bernapas sambil terus melaju.'] },
  { id: 'dasar', nama: 'Dasar laut', img: dasar, ikan: ['pari'], d: 'Dasar berpasir atau berlumpur di sekitar karang.', adapt: ['Tubuh pipih datar agar dapat menempel dan mengubur diri di pasir.', 'Mulut di sisi bawah untuk memangsa hewan dasar.', 'Spirakel di atas kepala untuk memasukkan air bersih ke insang.'] },
];
function WidgetHabitat() {
  const { go, setSpecies } = useApp();
  const [h, setH] = useState(0);
  const x = HAB[h];
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih habitat">
        {HAB.map((y, i) => <button key={y.id} role="tab" aria-selected={h === i} onClick={() => setH(i)} className="btn min-h-[40px] px-3 text-sm">{y.nama}</button>)}
      </div>
      <div key={x.id} className="pop-in overflow-hidden rounded-2xl border border-aqua/40 bg-navy/60">
        <div className="relative">
          <img src={x.img} alt={`Ilustrasi habitat ${x.nama.toLowerCase()}`} className="block h-48 w-full object-cover sm:h-56" />
          <div className="absolute inset-x-0 bottom-0 flex items-end gap-1 bg-gradient-to-t from-abyss/90 to-transparent p-2">
            {x.ikan.map((id) => (
              <button key={id} onClick={() => { setSpecies(id); go('galeri', id); }} className="rounded-xl border border-white/40 bg-abyss/50 p-1 transition hover:bg-sea/70" aria-label={`Lihat ${speciesById(id).nama}`}>
                <Thumb id={id} className="h-14 w-24" />
                <span className="block text-center text-xs font-bold">{speciesById(id).nama}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="p-3">
          <p className="text-foam">{x.d}</p>
          <ul className="mt-1.5 space-y-1">
            {x.adapt.map((a) => <li key={a} className="flex gap-2 text-foam"><Check className="mt-0.5 size-4 shrink-0 text-aqua" />{a}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ── F: pohon klasifikasi ── */
interface Node { nama: string; d: string; kids?: Node[]; sp?: string[] }
const TREE: Node = {
  nama: 'Pisces (ikan)', d: 'Vertebrata akuatik berinsang dan bersirip.', kids: [
    { nama: 'Agnatha', d: 'Ikan tak berahang. Mulut bulat pengisap, tanpa sirip berpasangan. Contoh: lamprey dan belut lendir (hagfish).' },
    { nama: 'Chondrichthyes', d: 'Ikan bertulang rawan. Sisik plakoid, 5–7 pasang celah insang, tanpa gelembung renang, pembuahan internal.', sp: SPECIES.filter((s) => s.kelas === 'Chondrichthyes').map((s) => s.id) },
    { nama: 'Osteichthyes', d: 'Ikan bertulang sejati. Insang tertutup operkulum, umumnya memiliki gelembung renang.', kids: [
      { nama: 'Actinopterygii', d: 'Ikan bersirip jari-jari. Kelompok terbesar: lebih dari 95% jenis ikan.', sp: SPECIES.filter((s) => s.kelas === 'Actinopterygii').map((s) => s.id) },
      { nama: 'Sarcopterygii', d: 'Ikan bersirip daging. Contoh: coelacanth (ikan raja laut dari Sulawesi) dan ikan paru-paru.' },
    ] },
  ],
};
function TreeNode({ n, depth }: { n: Node; depth: number }) {
  const { go, setSpecies } = useApp();
  const [open, setOpen] = useState(depth < 1);
  const has = !!(n.kids || n.sp);
  return (
    <li>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className={cn('flex w-full items-start gap-2 rounded-2xl border p-2.5 text-left transition', open ? 'border-aqua bg-sea/50' : 'border-aqua/30 bg-navy/60 hover:border-aqua')}>
        <ChevronRight className={cn('mt-1 size-4 shrink-0 text-aqua transition', open && 'rotate-90')} />
        <span><span className="block font-extrabold italic">{n.nama}</span>{open && <span className="block text-sm leading-snug text-foam">{n.d}</span>}</span>
      </button>
      {open && has && (
        <ul className="mt-1.5 ml-4 space-y-1.5 border-l-2 border-aqua/40 pl-3">
          {n.kids?.map((k) => <TreeNode key={k.nama} n={k} depth={depth + 1} />)}
          {n.sp && (
            <li className="flex flex-wrap gap-1.5">
              {n.sp.map((id) => (
                <button key={id} onClick={() => { setSpecies(id); go('galeri', id); }} className="rounded-xl border border-aqua/30 bg-navy/60 p-1 hover:border-aqua">
                  <Thumb id={id} className="h-12 w-20" />
                  <span className="block text-center text-[0.7rem] font-bold">{speciesById(id).nama}</span>
                </button>
              ))}
            </li>
          )}
        </ul>
      )}
    </li>
  );
}

function MiniCek({ l }: { l: Lesson }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div className="glass-soft p-3">
      <p className="mb-1 flex items-center gap-2 text-sm font-extrabold text-sun uppercase"><Sparkles className="size-4" /> Cek pemahaman</p>
      <p className="mb-2 text-lg font-extrabold">{l.cek.q}</p>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {l.cek.opts.map((o, i) => (
          <button key={o} onClick={() => setPick(i)} className={cn('flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-1.5 text-left font-bold transition', pick == null ? 'border-aqua/35 bg-navy/60 hover:border-aqua' : i === l.cek.a ? 'border-emerald-300 bg-emerald-500/25' : i === pick ? 'border-coral bg-coral/25' : 'border-aqua/20 opacity-60')}>
            {pick != null && i === l.cek.a && <Check className="size-4 text-emerald-300" />}
            {pick != null && i === pick && i !== l.cek.a && <X className="size-4 text-coral" />}
            {o}
          </button>
        ))}
      </div>
      {pick != null && <p className="pop-in mt-2 text-foam" role="status"><b>{pick === l.cek.a ? 'Benar! ' : 'Belum tepat. '}</b>{l.cek.why}</p>}
    </div>
  );
}

export default function Materi() {
  const { param, go, species } = useApp();
  const l = lessonById(param);
  const [done, setDone] = useState<string[]>(readDone);
  useEffect(() => {
    if (!l) return;
    setDone((d) => {
      if (d.includes(l.id)) return d;
      const n = [...d, l.id];
      try { localStorage.setItem('mp3d-baca', JSON.stringify(n)); } catch { /* abaikan */ }
      return n;
    });
  }, [l]);

  if (!l) {
    return (
      <div>
        <PageHead icon={<BookOpen className="size-8" />} title="Materi Pembelajaran" sub="Enam topik tentang morfologi dan anatomi ikan. Setiap topik dilengkapi gambar dari model 3D, ilustrasi interaktif, dan cek pemahaman.">
          <span className="chip">{done.length} / {LESSONS.length} dibuka</span>
        </PageHead>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {LESSONS.map((x) => {
            const I = LESSON_ICON[x.id];
            return (
              <button key={x.id} onClick={() => go('materi', x.id)} className="glass lift flex flex-col gap-2 p-4 text-left">
                <span className="flex items-center gap-3">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-[#6fe6ff] to-[#159fef] text-[#032049]"><I className="size-8" /></span>
                  <span><span className="block text-sm font-bold text-aqua">Materi {x.huruf}</span><span className="block text-xl leading-tight font-extrabold">{x.judul}</span></span>
                </span>
                <span className="flex-1 text-foam/90">{x.ringkas}</span>
                <span className="flex items-center gap-2 text-sm">{done.includes(x.id) ? <span className="chip border-emerald-300/60 bg-emerald-400/15 text-emerald-200"><Check className="size-3.5" /> Sudah dibuka</span> : <span className="chip">Baru</span>}<ArrowRight className="ml-auto size-5 text-aqua" /></span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const idx = LESSONS.indexOf(l);
  const I = LESSON_ICON[l.id];
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  return (
    <div>
      <PageHead icon={<I className="size-8" />} title={`${l.huruf}. ${l.judul}`} sub={l.ringkas}>
        <button className="btn" onClick={() => go('materi')}><ArrowLeft className="size-4" /> Semua materi</button>
      </PageHead>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <article className="glass space-y-4 p-4 sm:p-5">
          {l.isi.map((s) => (
            <section key={s.h} className="prose-sea">
              <h3 className="mb-1 text-2xl font-extrabold text-aqua">{s.h}</h3>
              {s.p.map((p) => <p key={p.slice(0, 24)} className="text-[1.05rem]">{p}</p>)}
            </section>
          ))}
          <Callout title="Poin penting">
            <ul className="space-y-1">{l.poin.map((p) => <li key={p} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-aqua" />{p}</li>)}</ul>
          </Callout>
          <MiniCek key={l.id} l={l} />
        </article>

        <div className="space-y-4">
          {(l.id === 'pengenalan' || l.id === 'organ') && (
            <div className="viewer relative overflow-hidden">
              <FishStage speciesId={species} autoRotate internal={l.id === 'organ'} opacity={l.id === 'organ' ? 0.22 : 1} className="h-[300px] w-full sm:h-[340px]" />
              <span className="absolute top-2 left-3 rounded-full bg-abyss/70 px-3 py-0.5 text-xs font-bold">{speciesById(species).nama} · model 3D dapat diputar</span>
            </div>
          )}
          <div className="glass p-4">
            <h3 className="mb-2 text-xl font-extrabold">{{ pengenalan: 'Delapan ciri umum ikan', struktur: 'Tiga bagian tubuh ikan', organ: 'Organ menurut sistemnya', perbedaan: 'Bandingkan luar dan dalam', habitat: 'Habitat dan adaptasinya', klasifikasi: 'Pohon klasifikasi ikan' }[l.id]}</h3>
            {l.id === 'pengenalan' && <WidgetCiri />}
            {l.id === 'struktur' && <WidgetRegion species={species} />}
            {l.id === 'organ' && <WidgetOrgan species={species} />}
            {l.id === 'perbedaan' && <WidgetCompare species={species} />}
            {l.id === 'habitat' && <WidgetHabitat />}
            {l.id === 'klasifikasi' && <ul className="space-y-1.5"><TreeNode n={TREE} depth={0} /></ul>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-sun flex-1" onClick={() => go('eksplorasi')}><Box className="size-5" /> Buka Eksplorasi 3D</button>
            <button className="btn flex-1" onClick={() => go('kuis')}><Gamepad2 className="size-5" /> Uji dengan kuis</button>
          </div>
        </div>
      </div>
      <nav className="mt-5 flex flex-wrap justify-between gap-2" aria-label="Navigasi materi">
        {prev ? <button className="btn" onClick={() => go('materi', prev.id)}><ArrowLeft className="size-4" /> {prev.huruf}. {prev.judul}</button> : <span />}
        {next ? <button className="btn" onClick={() => go('materi', next.id)}>{next.huruf}. {next.judul} <ArrowRight className="size-4" /></button> : <button className="btn btn-sun" onClick={() => go('kuis')}>Lanjut ke kuis <ArrowRight className="size-4" /></button>}
      </nav>
    </div>
  );
}
