import { ArrowRight, ClipboardCheck, Play } from 'lucide-react';
import Explorer from '../components/Explorer';
import { Thumb } from '../components/ui';
import { LESSONS } from '../data/lessons';
import { useApp } from '../lib/app';
import { LESSON_ICON } from './Materi';

export default function Home() {
  const { go } = useApp();
  return (
    <div className="space-y-5">
      <Explorer compact />

      <section aria-labelledby="h-materi">
        <h2 id="h-materi" className="sr-only">Materi pembelajaran</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {LESSONS.map((l) => {
            const I = LESSON_ICON[l.id];
            return (
              <button key={l.id} onClick={() => go('materi', l.id)} className="glass lift flex min-h-[132px] flex-col items-center justify-center gap-1.5 p-3 text-center">
                <I className="size-12 text-white drop-shadow-[0_0_10px_rgba(120,220,255,.8)]" strokeWidth={1.6} />
                <span className="font-display text-lg leading-tight font-extrabold">{l.judul}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3" aria-label="Fitur utama">
        <button onClick={() => go('simulasi')} className="glass-light lift flex items-center gap-3 p-3 text-left">
          <span className="relative grid h-28 w-32 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#3aa0ff] to-[#0a3a82] sm:w-36">
            <Thumb id="nila" className="h-full w-full" />
            <span className="absolute grid size-12 place-items-center rounded-full border-2 border-white bg-navy/85 text-white"><Play className="size-6 translate-x-0.5" /></span>
          </span>
          <span>
            <span className="font-display block text-2xl leading-none font-extrabold">Simulasi Interaktif</span>
            <span className="mt-1 block leading-snug">Lihat cara ikan bernapas, bergerak, dan bekerja organ tubuhnya.</span>
          </span>
        </button>
        <button onClick={() => go('kuis')} className="glass-light lift flex items-center gap-3 p-3 text-left">
          <span className="grid h-28 w-32 shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-[#3aa0ff] to-[#0a3a82] text-white sm:w-36"><ClipboardCheck className="size-16" strokeWidth={1.5} /></span>
          <span>
            <span className="font-display block text-2xl leading-none font-extrabold">Kuis & Evaluasi</span>
            <span className="mt-1 block leading-snug">Uji pemahamanmu dengan enam jenis soal interaktif.</span>
          </span>
        </button>
        <button onClick={() => go('galeri')} className="glass-light lift flex items-center gap-3 p-3 text-left">
          <span className="relative h-28 w-32 shrink-0 sm:w-36">
            {['tuna', 'hiu', 'badut'].map((id, i) => (
              <span key={id} className="absolute grid h-[68px] w-24 place-items-center rounded-xl border-2 border-white bg-gradient-to-b from-[#3aa0ff] to-[#0a3a82] shadow-lg" style={{ left: i * 14, top: i * 20, transform: `rotate(${[-7, 4, -3][i]}deg)` }}>
                <Thumb id={id} className="h-full w-full" />
              </span>
            ))}
          </span>
          <span>
            <span className="font-display block text-2xl leading-none font-extrabold">Galeri Ikan</span>
            <span className="mt-1 block leading-snug">Jelajahi delapan jenis ikan lengkap dengan ciri dan habitatnya.</span>
            <ArrowRight className="mt-1 size-5" />
          </span>
        </button>
      </section>
    </div>
  );
}
