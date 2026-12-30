import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BookOpen, Box, Fish, FlaskConical, Gamepad2, Home, Info, MonitorPlay, type LucideIcon } from 'lucide-react';

export type Page = 'beranda' | 'materi' | 'eksplorasi' | 'simulasi' | 'kuis' | 'galeri' | 'lab' | 'tentang';

export const NAV: { id: Page; label: string; icon: LucideIcon }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'materi', label: 'Materi', icon: BookOpen },
  { id: 'eksplorasi', label: 'Eksplorasi 3D', icon: Box },
  { id: 'simulasi', label: 'Simulasi', icon: MonitorPlay },
  { id: 'kuis', label: 'Kuis & Evaluasi', icon: Gamepad2 },
  { id: 'galeri', label: 'Galeri Ikan', icon: Fish },
  { id: 'lab', label: 'Laboratorium 3D', icon: FlaskConical },
  { id: 'tentang', label: 'Tentang Aplikasi', icon: Info },
];

interface Ctx {
  page: Page;
  param: string | null;
  go(p: Page, param?: string): void;
  species: string;
  setSpecies(id: string): void;
}

export const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

function parse(): { page: Page; param: string | null } {
  const [, p, q] = location.hash.split('/');
  const page = NAV.some((n) => n.id === p) ? (p as Page) : 'beranda';
  return { page, param: q ? decodeURIComponent(q) : null };
}

/** Navigasi berbasis hash: aman untuk GitHub Pages dan berkas statis tunggal. */
export function useHashRoute() {
  const [r, setR] = useState(parse);
  useEffect(() => {
    const on = () => {
      setR(parse());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((p: Page, param?: string) => {
    const h = `#/${p}${param ? '/' + encodeURIComponent(param) : ''}`;
    if (location.hash === h) window.scrollTo({ top: 0, behavior: 'smooth' });
    else location.hash = h;
  }, []);
  return { ...r, go };
}

export function loadScores(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem('mp3d-skor') || '{}');
  } catch {
    return {};
  }
}
export function saveScore(id: string, score: number) {
  try {
    const s = loadScores();
    if (!(id in s) || score > s[id]) {
      s[id] = score;
      localStorage.setItem('mp3d-skor', JSON.stringify(s));
    }
  } catch {
    /* penyimpanan lokal tidak tersedia */
  }
}
