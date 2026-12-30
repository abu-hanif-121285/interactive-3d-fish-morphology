import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { SPECIES } from '../data/species';
import { partById } from '../data/parts';
import { usePartImage, useThumb } from '../three/snapshot';
import { cn } from '../utils/cn';

/** Thumbnail spesies — dirender langsung dari model 3D. */
export function Thumb({ id, className }: { id: string; className?: string }) {
  const u = useThumb(id);
  return u ? <img src={u} alt="" draggable={false} className={cn('object-contain', className)} /> : <div className={cn('shimmer rounded-xl', className)} />;
}

/** Ilustrasi bagian tubuh — potret dekat dari model 3D. */
export function PartImg({ species, part, className }: { species: string; part: string; className?: string }) {
  const u = usePartImage(species, part);
  if (!u) return <div className={cn('shimmer', className)} />;
  return (
    <div className={cn('relative', className)}>
      <img src={u} alt="" draggable={false} className="h-full w-full object-contain" />
      {partById(part)?.group === 'eksternal' && <span className="pointer-events-none absolute top-1/2 left-1/2 size-[34%] max-h-16 max-w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-sun shadow-[0_0_12px_rgba(255,201,60,.7)]" />}
    </div>
  );
}

export function SpeciesSelect({ value, onChange, className }: { value: string; onChange: (id: string) => void; className?: string }) {
  return (
    <label className={cn('relative inline-flex items-center', className)}>
      <span className="sr-only">Pilih jenis ikan</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="btn appearance-none pr-10 pl-4 text-sm"
      >
        {SPECIES.map((s) => (
          <option key={s.id} value={s.id} className="bg-navy text-white">
            {s.nama}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-4" />
    </label>
  );
}

export function PageHead({ icon, title, sub, children }: { icon: ReactNode; title: string; sub: string; children?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-end gap-4">
      <div className="hidden size-14 shrink-0 place-items-center rounded-2xl border border-aqua/50 bg-sea/50 text-aqua shadow-[0_0_24px_rgba(53,214,255,.35)] sm:grid">{icon}</div>
      <div className="min-w-0 flex-1">
        <h2 className="text-3xl leading-tight font-extrabold sm:text-4xl">{title}</h2>
        <p className="max-w-3xl text-foam/90">{sub}</p>
      </div>
      {children}
    </header>
  );
}

export function Callout({ tone = 'aqua', title, children }: { tone?: 'aqua' | 'sun' | 'coral'; title: string; children: ReactNode }) {
  const c = tone === 'sun' ? 'border-sun/60 bg-sun/10' : tone === 'coral' ? 'border-coral/60 bg-coral/10' : 'border-aqua/40 bg-aqua/10';
  const t = tone === 'sun' ? 'text-sun' : tone === 'coral' ? 'text-coral' : 'text-aqua';
  return (
    <div className={cn('rounded-2xl border p-3', c)}>
      <p className={cn('mb-1 text-sm font-extrabold tracking-wide uppercase', t)}>{title}</p>
      <div className="text-[0.95rem] leading-relaxed text-foam">{children}</div>
    </div>
  );
}
