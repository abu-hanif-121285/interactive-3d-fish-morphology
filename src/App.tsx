import { Menu, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import bg from './assets/bg-ocean.jpg';
import Explorer from './components/Explorer';
import { PageHead } from './components/ui';
import { AppCtx, NAV, useHashRoute, type Page } from './lib/app';
import Galeri from './pages/Galeri';
import Home from './pages/Home';
import Kuis from './pages/Kuis';
import Lab from './pages/Lab';
import Materi from './pages/Materi';
import Simulasi from './pages/Simulasi';
import Tentang from './pages/Tentang';
import { cn } from './utils/cn';

function Logo({ small }: { small?: boolean }) {
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <svg viewBox="0 0 96 72" className={cn('shrink-0 drop-shadow-[0_4px_10px_rgba(0,10,50,.6)]', small ? 'h-10 w-14' : 'h-12 w-16 sm:h-[72px] sm:w-24')} aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#8fdcff" /></linearGradient>
        </defs>
        <path d="M6 40c10-20 34-30 56-22 8 3 14 8 18 14l12-12c2 10 2 22 0 32L80 40c-4 8-12 14-22 17-20 6-42-2-52-17z" fill="url(#lg)" stroke="#0a3a82" strokeWidth="3" strokeLinejoin="round" />
        <path d="M36 18c6-10 18-14 28-12-4 4-6 9-6 14z" fill="#35d6ff" stroke="#0a3a82" strokeWidth="3" strokeLinejoin="round" />
        <path d="M30 26c5 8 5 20 0 28" fill="none" stroke="#0a3a82" strokeWidth="3" strokeLinecap="round" />
        <circle cx="19" cy="35" r="4.5" fill="#06224f" />
        <path d="M40 34h24M40 42h20M40 50h12" stroke="#0f6fd6" strokeWidth="3" strokeLinecap="round" opacity=".7" />
        <path d="M2 62c10-6 18 6 30 0s20-6 30 0 20 6 32-2" fill="none" stroke="#35d6ff" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <h1 className={cn('logo-title', small ? 'text-2xl' : 'text-[1.7rem] sm:text-5xl xl:text-6xl')}>
        Morfologi Pisces <span className="logo-3d">3D</span>
      </h1>
    </div>
  );
}

function Nav({ page, go, onPick }: { page: Page; go: (p: Page) => void; onPick?: () => void }) {
  return (
    <ul className="space-y-1">
      {NAV.map((n) => {
        const on = n.id === page;
        return (
          <li key={n.id}>
            <button
              onClick={() => { go(n.id); onPick?.(); }}
              aria-current={on ? 'page' : undefined}
              className={cn(
                'flex min-h-[50px] w-full items-center gap-3 rounded-2xl px-3 text-left font-display text-[1.08rem] font-bold transition',
                on ? 'bg-gradient-to-b from-[#6fe6ff] to-[#159fef] text-[#032049] shadow-[0_0_22px_rgba(70,210,255,.55),inset_0_1px_0_rgba(255,255,255,.6)]' : 'text-white hover:bg-white/12'
              )}
            >
              <n.icon className="size-6 shrink-0" />
              {n.label}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default function App() {
  const { page, param, go } = useHashRoute();
  const [species, setSpecies] = useState('nila');
  const [menu, setMenu] = useState(false);
  const ctx = useMemo(() => ({ page, param, go, species, setSpecies }), [page, param, go, species]);
  const bubbles = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ left: (i * 61) % 100, size: 6 + ((i * 7) % 16), dur: 12 + ((i * 5) % 14), delay: -((i * 3.7) % 20) })), []);

  useEffect(() => {
    const t = NAV.find((n) => n.id === page)?.label;
    document.title = page === 'beranda' ? 'Morfologi Pisces 3D — Belajar Anatomi Ikan Interaktif' : `${t} · Morfologi Pisces 3D`;
  }, [page]);
  useEffect(() => {
    if (!menu) return;
    const on = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [menu]);

  return (
    <AppCtx.Provider value={ctx}>
      <div className="ocean" style={{ backgroundImage: `url(${bg})` }} aria-hidden="true">
        <div className="rays">
          {[8, 26, 47, 66, 84].map((l, i) => <i key={l} style={{ left: `${l}%`, animationDelay: `${-i * 2.3}s`, animationDuration: `${9 + i * 2}s` }} />)}
        </div>
        {bubbles.map((b, i) => <span key={i} className="bubble" style={{ left: `${b.left}%`, width: b.size, height: b.size, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }} />)}
      </div>

      <a href="#utama" onClick={(e) => { e.preventDefault(); document.getElementById('utama')?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-sun focus:px-4 focus:py-2 focus:font-bold focus:text-navy">Lewati ke konten utama</a>

      <div className="relative z-10 mx-auto max-w-[1520px] px-3 pb-6 sm:px-5">
        <header className="flex items-center gap-3 py-3 lg:flex-col lg:gap-2 lg:py-4">
          <button className="btn size-12 shrink-0 p-0 lg:hidden" onClick={() => setMenu(true)} aria-label="Buka menu" aria-expanded={menu}><Menu className="size-6" /></button>
          <button onClick={() => go('beranda')} aria-label="Morfologi Pisces 3D — ke beranda" className="min-w-0 rounded-2xl"><Logo /></button>
          {page === 'beranda' && (
            <p className="hidden rounded-full border border-aqua/50 bg-navy/75 px-6 py-1.5 text-center font-display text-lg leading-tight font-semibold text-white shadow-[0_0_24px_rgba(53,214,255,.3)] lg:block xl:text-xl">
              Media Pembelajaran Interaktif tentang Struktur, Anatomi, dan Fungsi Organ pada Ikan
            </p>
          )}
        </header>

        <div className="lg:grid lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-5">
          <nav className="glass sticky top-4 hidden self-start p-2.5 lg:block" aria-label="Menu utama">
            <Nav page={page} go={go} />
          </nav>
          <main id="utama" tabIndex={-1} key={page} className="page-in min-w-0 outline-none">
            {page === 'beranda' && <Home />}
            {page === 'materi' && <Materi />}
            {page === 'eksplorasi' && (
              <div>
                <PageHead icon={<BoxIcon />} title="Eksplorasi 3D" sub="Pilih mode anatomi, putar model, lalu sentuh titik hotspot untuk membuka nama, ilustrasi, fungsi, dan fakta ilmiah setiap bagian tubuh." />
                <Explorer initialPart={param} />
              </div>
            )}
            {page === 'simulasi' && <Simulasi />}
            {page === 'kuis' && <Kuis />}
            {page === 'galeri' && <Galeri />}
            {page === 'lab' && <Lab />}
            {page === 'tentang' && <Tentang />}
          </main>
        </div>

        <footer className="mt-8 flex items-center justify-center gap-4 pb-2 text-center">
          <span className="h-0.5 w-12 rounded-full bg-gradient-to-r from-transparent to-aqua sm:w-28" />
          <p className="font-display text-xl font-bold italic sm:text-2xl" style={{ textShadow: '0 2px 10px rgba(0,10,50,.8)' }}>Created by Wiyanto Abu Hanif</p>
          <span className="h-0.5 w-12 rounded-full bg-gradient-to-l from-transparent to-aqua sm:w-28" />
        </footer>
      </div>

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu utama">
          <div className="absolute inset-0 bg-abyss/70 backdrop-blur-sm" onClick={() => setMenu(false)} />
          <div className="glass pop-in absolute inset-y-2 left-2 w-[min(86vw,320px)] overflow-y-auto p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <Logo small />
              <button className="btn size-11 shrink-0 p-0" onClick={() => setMenu(false)} aria-label="Tutup menu" autoFocus><X className="size-5" /></button>
            </div>
            <Nav page={page} go={go} onPick={() => setMenu(false)} />
          </div>
        </div>
      )}
    </AppCtx.Provider>
  );
}

function BoxIcon() {
  const I = NAV[2].icon;
  return <I className="size-8" />;
}
