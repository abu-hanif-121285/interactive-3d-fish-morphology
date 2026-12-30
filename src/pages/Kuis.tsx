import { ArrowRight, BookOpen, Box, Check, CircleHelp, Crosshair, Gamepad2, GripVertical, Image as ImageIcon, Layers, ListChecks, RotateCcw, Fish, Trophy, X, type LucideIcon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import FishStage from '../components/FishStage';
import { PageHead, PartImg } from '../components/ui';
import { LESSONS } from '../data/lessons';
import { PARTS, partById, partsOf } from '../data/parts';
import { BANK, DRAG_EXT, DRAG_INT, shuffle, type MCQ } from '../data/quiz';
import { loadScores, saveScore, useApp } from '../lib/app';
import { useSideView } from '../three/snapshot';
import { cn } from '../utils/cn';

type Mode = 'campuran' | 'eksternal' | 'internal' | 'gambar' | 'hotspot' | 'drag';
interface Item { prompt: string; img?: string; yours: string; correct: string; ok: boolean; why: string; topik: string }

const MODES: { id: Mode; judul: string; desk: string; icon: LucideIcon; n: string }[] = [
  { id: 'campuran', judul: 'Pilihan Ganda', desk: 'Soal campuran tentang morfologi, anatomi, dan klasifikasi ikan.', icon: ListChecks, n: '10 soal' },
  { id: 'gambar', judul: 'Tebak Organ dari Gambar', desk: 'Lihat potret bagian tubuh dari model 3D lalu tebak namanya.', icon: ImageIcon, n: '8 soal' },
  { id: 'hotspot', judul: 'Identifikasi Hotspot 3D', desk: 'Putar model dan klik titik yang menunjukkan bagian yang diminta.', icon: Crosshair, n: '8 soal' },
  { id: 'drag', judul: 'Drag & Drop Label', desk: 'Seret nama bagian tubuh ke lokasi yang tepat pada gambar ikan.', icon: GripVertical, n: '16 label' },
  { id: 'eksternal', judul: 'Kuis Anatomi Eksternal', desk: 'Khusus bagian luar: sirip, sisik, operkulum, dan alat indra.', icon: Fish, n: '8 soal' },
  { id: 'internal', judul: 'Kuis Anatomi Internal', desk: 'Khusus organ dalam: insang, jantung, pencernaan, dan lainnya.', icon: Layers, n: '8 soal' },
];

function Progress({ i, n }: { i: number; n: number }) {
  return (
    <div className="mb-3 flex items-center gap-3">
      <span className="chip">Soal {Math.min(i + 1, n)} / {n}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-navy"><div className="h-full rounded-full bg-gradient-to-r from-aqua to-sun transition-all duration-500" style={{ width: `${(i / n) * 100}%` }} /></div>
    </div>
  );
}

function Feedback({ ok, text, onNext, last }: { ok: boolean; text: string; onNext: () => void; last: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className={cn('pop-in mt-3 rounded-2xl border p-3', ok ? 'border-emerald-300/70 bg-emerald-400/15' : 'border-coral/70 bg-coral/15')} role="status">
      <p className="flex items-center gap-2 text-lg font-extrabold">{ok ? <><Check className="size-5 text-emerald-300" /> Benar!</> : <><X className="size-5 text-coral" /> Belum tepat</>}</p>
      <p className="text-foam">{text}</p>
      <button ref={ref} className="btn btn-sun mt-2" onClick={onNext}>{last ? 'Lihat hasil' : 'Soal berikutnya'} <ArrowRight className="size-4" /></button>
    </div>
  );
}

/* ───────── pilihan ganda & tebak gambar ───────── */
interface Q { prompt: string; img?: string; opts: string[]; a: number; why: string; topik: string }
function Choice({ qs, onDone }: { qs: Q[]; onDone: (items: Item[]) => void }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const items = useRef<Item[]>([]);
  const q = qs[i];
  const choose = (k: number) => {
    if (pick != null) return;
    setPick(k);
    items.current.push({ prompt: q.prompt, img: q.img, yours: q.opts[k], correct: q.opts[q.a], ok: k === q.a, why: q.why, topik: q.topik });
  };
  const next = () => { if (i + 1 >= qs.length) onDone(items.current); else { setI(i + 1); setPick(null); } };
  return (
    <div className="glass mx-auto max-w-3xl p-4 sm:p-6">
      <Progress i={i} n={qs.length} />
      {q.img && (
        <div className="mb-3 overflow-hidden rounded-2xl border border-aqua/40 bg-gradient-to-b from-sea/60 to-navy/80">
          <PartImg species="nila" part={q.img} className="mx-auto aspect-[44/27] w-full max-w-md" />
        </div>
      )}
      <h3 className="mb-3 text-xl leading-snug font-extrabold sm:text-2xl">{q.prompt}</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.opts.map((o, k) => {
          const state = pick == null ? '' : k === q.a ? 'ok' : k === pick ? 'no' : 'dim';
          return (
            <button key={o} disabled={pick != null} onClick={() => choose(k)}
              className={cn('flex min-h-[52px] items-center gap-3 rounded-2xl border px-3 py-2 text-left font-bold transition',
                state === '' && 'border-aqua/40 bg-navy/60 hover:border-aqua hover:bg-sea/70',
                state === 'ok' && 'border-emerald-300 bg-emerald-500/30', state === 'no' && 'border-coral bg-coral/30', state === 'dim' && 'border-aqua/20 bg-navy/40 opacity-60')}>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sea text-sm">{state === 'ok' ? <Check className="size-4" /> : state === 'no' ? <X className="size-4" /> : 'ABCD'[k]}</span>
              {o}
            </button>
          );
        })}
      </div>
      {pick != null && <Feedback ok={pick === q.a} text={q.why} onNext={next} last={i + 1 >= qs.length} />}
    </div>
  );
}

/* ───────── identifikasi hotspot ───────── */
function HotspotQuiz({ onDone }: { onDone: (items: Item[]) => void }) {
  const targets = useMemo(() => [...shuffle(partsOf('eksternal')).slice(0, 5), ...shuffle(partsOf('internal').filter((p) => !p.id.startsWith('sistem'))).slice(0, 3)], []);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const items = useRef<Item[]>([]);
  const t = targets[i];
  const internal = t.group === 'internal';
  const ids = useMemo(() => partsOf(t.group).filter((p) => !p.id.startsWith('sistem')).map((p) => p.id), [t.group]);
  const choose = (id: string) => {
    if (pick) return;
    setPick(id);
    items.current.push({ prompt: `Tunjukkan letak: ${t.nama}`, yours: partById(id)?.nama ?? '-', correct: t.nama, ok: id === t.id, why: t.fungsi, topik: t.id });
  };
  const next = () => { if (i + 1 >= targets.length) onDone(items.current); else { setI(i + 1); setPick(null); } };
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="viewer relative overflow-hidden">
        <FishStage speciesId="nila" internal={internal} cut={internal ? 1 : 0} opacity={1} hotspots={pick ? 'label' : 'dot'} hotspotIds={pick ? [t.id, ...(pick !== t.id ? [pick] : [])] : ids} selected={pick ? t.id : null} onSelect={choose} pickMesh={false} swim={0.4} className="h-[420px] w-full sm:h-[520px]" />
        <p className="pointer-events-none absolute top-2 left-4 text-xs text-foam/80">Model dapat diputar dan diperbesar untuk mencari titik yang tepat.</p>
      </div>
      <div className="glass p-4">
        <Progress i={i} n={targets.length} />
        <p className="text-sm font-bold text-aqua uppercase">{internal ? 'Anatomi internal' : 'Anatomi eksternal'}</p>
        <h3 className="text-2xl leading-tight font-extrabold">Klik hotspot yang menunjukkan <span className="text-sun">{t.nama}</span></h3>
        <p className="mt-2 text-foam/90">Petunjuk: {t.fungsi}</p>
        {pick && <Feedback ok={pick === t.id} text={pick === t.id ? `Itu memang ${t.nama.toLowerCase()}.` : `Titik yang kamu pilih adalah ${partById(pick)?.nama.toLowerCase()}. Letak ${t.nama.toLowerCase()} ditandai warna kuning pada model.`} onNext={next} last={i + 1 >= targets.length} />}
      </div>
    </div>
  );
}

/* ───────── drag & drop ───────── */
function DragBoard({ ids, internal, onDone, board }: { ids: string[]; internal: boolean; onDone: (items: Item[]) => void; board: number }) {
  const view = useSideView('nila', internal);
  const chips = useMemo(() => shuffle(ids), [ids]);
  const [placed, setPlaced] = useState<Record<string, string>>({}); // zona → label
  const [held, setHeld] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null);
  const [checked, setChecked] = useState(false);
  const start = useRef({ x: 0, y: 0, moved: false });
  const used = new Set(Object.values(placed));
  const assign = (zone: string, label: string) => {
    setPlaced((p) => {
      const n: Record<string, string> = {};
      for (const [z, l] of Object.entries(p)) if (l !== label && z !== zone) n[z] = l;
      n[zone] = label;
      return n;
    });
    setHeld(null);
  };
  const down = (e: React.PointerEvent, id: string) => {
    if (checked) return;
    start.current = { x: e.clientX, y: e.clientY, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({ id, x: e.clientX, y: e.clientY });
  };
  const move = (e: React.PointerEvent) => {
    if (!drag) return;
    if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 6) start.current.moved = true;
    setDrag({ ...drag, x: e.clientX, y: e.clientY });
  };
  const up = (e: React.PointerEvent) => {
    if (!drag) return;
    const id = drag.id;
    setDrag(null);
    if (!start.current.moved) { setHeld((h) => (h === id ? null : id)); return; }
    const el = document.elementsFromPoint(e.clientX, e.clientY).find((x) => (x as HTMLElement).dataset?.zone) as HTMLElement | undefined;
    if (el?.dataset.zone) assign(el.dataset.zone, id);
  };
  const full = ids.every((z) => placed[z]);
  const finish = () => onDone(ids.map((z) => ({ prompt: `Letak ${partById(z)!.nama} (${internal ? 'internal' : 'eksternal'})`, yours: partById(placed[z])?.nama ?? '-', correct: partById(z)!.nama, ok: placed[z] === z, why: partById(z)!.fungsi, topik: z })));
  return (
    <div className="glass mx-auto max-w-5xl p-3 sm:p-5">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="chip">Papan {board} / 2 · {internal ? 'Anatomi internal' : 'Anatomi eksternal'}</span>
        <p className="text-sm text-foam/90">Seret label ke lingkaran bernomor, atau ketuk label lalu ketuk lingkarannya.</p>
      </div>
      <div className="relative mx-auto overflow-hidden rounded-2xl border border-aqua/40 bg-gradient-to-b from-sea/70 to-navy/90 select-none">
        {view ? <img src={view.url} alt={`Tampak samping ikan nila ${internal ? 'dengan potongan organ dalam' : ''}`} className="block w-full" draggable={false} /> : <div className="shimmer aspect-[16/9] w-full" />}
        {view && ids.map((z, k) => {
          const [x, y] = view.pts[z] ?? [50, 50];
          const lab = placed[z];
          const ok = checked ? lab === z : null;
          return (
            <button key={z} data-zone={z} disabled={checked} onClick={() => { if (held) assign(z, held); else if (lab) setPlaced((p) => { const n = { ...p }; delete n[z]; return n; }); }}
              aria-label={`Zona ${k + 1}${lab ? ', berisi ' + partById(lab)!.nama : ', kosong'}`}
              style={{ left: `${x}%`, top: `${y}%` }}
              className={cn('absolute min-h-[30px] min-w-[30px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 px-2 text-[0.7rem] leading-tight font-extrabold whitespace-nowrap shadow-lg transition sm:text-xs',
                ok === true && 'border-white bg-emerald-500 text-white', ok === false && 'border-white bg-coral text-white',
                ok === null && (lab ? 'border-white bg-navy text-white' : held ? 'animate-pulse border-sun bg-sun/40 text-white' : 'border-white bg-sea/90 text-white'))}>
              {lab ? partById(lab)!.nama : k + 1}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2" aria-label="Label yang tersedia">
        {chips.map((id) => (
          <button key={id} disabled={checked} onPointerDown={(e) => down(e, id)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setHeld((h) => (h === id ? null : id)); } }}
            className={cn('btn min-h-[42px] touch-none px-3 text-sm', held === id && 'btn-sun', used.has(id) && 'opacity-45', drag?.id === id && 'opacity-30')}>
            <GripVertical className="size-4" /> {partById(id)!.nama}
          </button>
        ))}
      </div>
      {drag && start.current.moved && (
        <div className="btn btn-sun pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 text-sm shadow-2xl" style={{ left: drag.x, top: drag.y }}>{partById(drag.id)!.nama}</div>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {!checked ? (
          <button className="btn btn-sun" disabled={!full} onClick={() => setChecked(true)}><Check className="size-5" /> Periksa jawaban</button>
        ) : (
          <>
            <span className="font-extrabold">{ids.filter((z) => placed[z] === z).length} dari {ids.length} label tepat</span>
            <button className="btn btn-sun" onClick={finish}>{board === 1 ? 'Papan berikutnya' : 'Lihat hasil'} <ArrowRight className="size-4" /></button>
          </>
        )}
        {!full && !checked && <span className="text-sm text-foam/80">Tempatkan semua label terlebih dahulu.</span>}
      </div>
    </div>
  );
}

function DragQuiz({ onDone }: { onDone: (items: Item[]) => void }) {
  const [b, setB] = useState(1);
  const acc = useRef<Item[]>([]);
  return b === 1
    ? <DragBoard key={1} board={1} ids={DRAG_EXT} internal={false} onDone={(it) => { acc.current = it; setB(2); }} />
    : <DragBoard key={2} board={2} ids={DRAG_INT} internal onDone={(it) => onDone([...acc.current, ...it])} />;
}

/* ───────── hasil ───────── */
function Result({ mode, items, onRetry, onMenu }: { mode: Mode; items: Item[]; onRetry: () => void; onMenu: () => void }) {
  const { go } = useApp();
  const benar = items.filter((x) => x.ok).length;
  const salah = items.length - benar;
  const nilai = Math.round((benar / Math.max(1, items.length)) * 100);
  useEffect(() => saveScore(mode, nilai), [mode, nilai]);
  const recs = useMemo(() => {
    const seen = new Set<string>();
    const out: { label: string; sub: string; act: () => void; icon: LucideIcon }[] = [];
    for (const it of items.filter((x) => !x.ok)) {
      if (seen.has(it.topik)) continue;
      seen.add(it.topik);
      const part = partById(it.topik);
      if (part) {
        out.push({ label: part.nama, sub: `Amati di Eksplorasi 3D (${part.group})`, act: () => go('eksplorasi', part.id), icon: Box });
        if (!seen.has('m:' + part.materi)) { seen.add('m:' + part.materi); const l = LESSONS.find((x) => x.id === part.materi)!; out.push({ label: `Materi ${l.huruf}. ${l.judul}`, sub: 'Baca ulang penjelasannya', act: () => go('materi', l.id), icon: BookOpen }); }
      } else {
        const l = LESSONS.find((x) => x.id === it.topik);
        if (l) out.push({ label: `Materi ${l.huruf}. ${l.judul}`, sub: 'Baca ulang penjelasannya', act: () => go('materi', l.id), icon: BookOpen });
      }
    }
    return out.slice(0, 6);
  }, [items, go]);
  const pesan = nilai >= 90 ? 'Luar biasa! Kamu menguasai materi ini.' : nilai >= 70 ? 'Bagus! Tinggal sedikit lagi untuk sempurna.' : nilai >= 50 ? 'Cukup baik. Pelajari lagi bagian yang masih keliru.' : 'Jangan menyerah. Ulangi materi lalu coba kembali.';
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="glass grid items-center gap-4 p-5 sm:grid-cols-[auto_1fr]">
        <div className="relative mx-auto grid size-40 place-items-center rounded-full" style={{ background: `conic-gradient(#ffc93c ${nilai * 3.6}deg, rgba(255,255,255,.14) 0)` }} role="img" aria-label={`Nilai ${nilai} dari 100`}>
          <div className="grid size-32 place-items-center rounded-full bg-navy text-center">
            <div><p className="font-display text-5xl leading-none font-extrabold">{nilai}</p><p className="text-sm text-foam/80">Nilai</p></div>
          </div>
        </div>
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-sun uppercase"><Trophy className="size-4" /> Hasil {MODES.find((m) => m.id === mode)!.judul}</p>
          <h3 className="text-3xl leading-tight font-extrabold">{pesan}</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-2xl border border-emerald-300/60 bg-emerald-400/15 px-4 py-2 font-extrabold"><Check className="mr-1 inline size-5 text-emerald-300" />{benar} benar</span>
            <span className="rounded-2xl border border-coral/60 bg-coral/15 px-4 py-2 font-extrabold"><X className="mr-1 inline size-5 text-coral" />{salah} salah</span>
            <span className="rounded-2xl border border-aqua/40 bg-aqua/10 px-4 py-2 font-extrabold">{items.length} soal</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn btn-sun" onClick={onRetry}><RotateCcw className="size-5" /> Ulangi kuis</button>
            <button className="btn" onClick={onMenu}>Pilih kuis lain</button>
          </div>
        </div>
      </div>

      <div className="glass p-4">
        <h3 className="mb-2 text-xl font-extrabold">Rekomendasi belajar</h3>
        {recs.length === 0 ? (
          <p className="text-foam">Semua jawaban benar. Coba jenis kuis lain atau jelajahi spesies berbeda di Galeri Ikan.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {recs.map((r) => (
              <button key={r.label + r.sub} onClick={r.act} className="lift flex items-center gap-3 rounded-2xl border border-aqua/35 bg-navy/60 p-3 text-left">
                <r.icon className="size-7 shrink-0 text-aqua" />
                <span><span className="block font-extrabold">{r.label}</span><span className="text-sm text-foam/80">{r.sub}</span></span>
                <ArrowRight className="ml-auto size-4 text-aqua" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="glass p-4">
        <h3 className="mb-2 text-xl font-extrabold">Pembahasan setiap soal</h3>
        <ol className="space-y-2">
          {items.map((it, i) => (
            <li key={i} className={cn('rounded-2xl border p-3', it.ok ? 'border-emerald-300/40 bg-emerald-400/10' : 'border-coral/50 bg-coral/10')}>
              <div className="flex gap-3">
                <span className={cn('grid size-8 shrink-0 place-items-center rounded-full font-extrabold', it.ok ? 'bg-emerald-500' : 'bg-coral')}>{it.ok ? <Check className="size-4" /> : <X className="size-4" />}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold">{i + 1}. {it.prompt}</p>
                  {it.img && <PartImg species="nila" part={it.img} className="my-1 h-24 w-[156px] overflow-hidden rounded-xl border border-aqua/30 bg-sea/40" />}
                  <p className="text-sm">Jawabanmu: <b className={it.ok ? 'text-emerald-300' : 'text-coral'}>{it.yours}</b>{!it.ok && <> · Jawaban benar: <b className="text-emerald-300">{it.correct}</b></>}</p>
                  <p className="mt-0.5 text-[0.95rem] leading-relaxed text-foam">{it.why}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ───────── halaman ───────── */
export default function Kuis() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<Item[] | null>(null);
  const scores = useMemo(loadScores, [result, mode]);
  const qs = useMemo<Q[]>(() => {
    if (!mode) return [];
    const map = (m: MCQ): Q => {
      const order = shuffle(m.opts.map((_, k) => k));
      return { prompt: m.q, opts: order.map((k) => m.opts[k]), a: order.indexOf(m.a), why: m.why, topik: m.topik };
    };
    if (mode === 'campuran') return shuffle(BANK).slice(0, 10).map(map);
    if (mode === 'eksternal' || mode === 'internal') return shuffle(BANK.filter((b) => b.cat === mode)).slice(0, 8).map(map);
    if (mode === 'gambar') {
      const pool = PARTS.filter((p) => !['sisik', 'gurat-sisi', 'lubang-hidung'].includes(p.id));
      return shuffle(pool).slice(0, 8).map((p) => {
        const others = shuffle(PARTS.filter((x) => x.group === p.group && x.id !== p.id)).slice(0, 3);
        const opts = shuffle([p, ...others]);
        return { prompt: 'Bagian tubuh ikan apakah yang ditunjukkan gambar ini?', img: p.id, opts: opts.map((o) => o.nama), a: opts.indexOf(p), why: `${p.nama}: ${p.fungsi}`, topik: p.id };
      });
    }
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, run]);
  const done = (items: Item[]) => { setResult(items); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const menu = () => { setMode(null); setResult(null); };
  const info = MODES.find((m) => m.id === mode);

  return (
    <div>
      <PageHead icon={<Gamepad2 className="size-8" />} title="Kuis & Evaluasi" sub={info ? info.desk : 'Uji pemahamanmu dengan enam jenis latihan interaktif. Setelah selesai, lihat nilai, pembahasan, dan rekomendasi belajar.'}>
        {mode && <button className="btn" onClick={menu}><X className="size-4" /> Keluar kuis</button>}
      </PageHead>
      {!mode && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {MODES.map((m) => (
            <button key={m.id} onClick={() => { setMode(m.id); setResult(null); setRun((r) => r + 1); }} className="glass lift flex flex-col gap-2 p-4 text-left">
              <span className="flex items-center gap-3">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-[#6fe6ff] to-[#159fef] text-[#032049]"><m.icon className="size-8" /></span>
                <span className="text-xl leading-tight font-extrabold">{m.judul}</span>
              </span>
              <span className="flex-1 text-foam/90">{m.desk}</span>
              <span className="flex items-center gap-2 text-sm">
                <span className="chip">{m.n}</span>
                {scores[m.id] != null ? <span className="chip border-sun/60 bg-sun/15 text-sun"><Trophy className="size-3.5" /> Terbaik {scores[m.id]}</span> : <span className="text-foam/70">Belum dikerjakan</span>}
                <ArrowRight className="ml-auto size-5 text-aqua" />
              </span>
            </button>
          ))}
          <div className="glass-soft flex items-start gap-3 p-4 sm:col-span-2 xl:col-span-3">
            <CircleHelp className="mt-0.5 size-6 shrink-0 text-aqua" />
            <p className="text-foam">Setiap kuis mengacak soal dari bank soal, sehingga dapat diulang berkali-kali. Nilai terbaik disimpan di perangkat ini dan tetap tersedia tanpa koneksi internet.</p>
          </div>
        </div>
      )}
      {mode && !result && (
        <div key={run} className="page-in">
          {(mode === 'campuran' || mode === 'eksternal' || mode === 'internal' || mode === 'gambar') && <Choice qs={qs} onDone={done} />}
          {mode === 'hotspot' && <HotspotQuiz onDone={done} />}
          {mode === 'drag' && <DragQuiz onDone={done} />}
        </div>
      )}
      {mode && result && <Result mode={mode} items={result} onRetry={() => { setResult(null); setRun((r) => r + 1); }} onMenu={menu} />}
    </div>
  );
}
