import { Activity, ArrowDown, ArrowUp, Droplets, MonitorPlay, Pause, Play, RotateCcw, Soup, Waves, Wind, type LucideIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import FishStage, { type SimTick } from '../components/FishStage';
import GillExchange from '../components/GillExchange';
import { Callout, PageHead, SpeciesSelect } from '../components/ui';
import { SIMS, simById } from '../data/sims';
import { speciesById } from '../data/species';
import { useApp } from '../lib/app';
import { cn } from '../utils/cn';

const ICON: Record<string, LucideIcon> = { napas: Wind, arus: Droplets, sirip: Waves, cerna: Soup, darah: Activity, gelembung: ArrowUp };

export default function Simulasi() {
  const { param, go, species, setSpecies } = useApp();
  const sim = simById(param);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [resetKey, setResetKey] = useState(0);
  const [seek, setSeek] = useState<{ t: number; key: number } | undefined>();
  const [tick, setTick] = useState<SimTick>({ stage: 0, t: 0, total: 1, gas: 0.5 });
  const [gas, setGas] = useState(0.5);
  const [ghost, setGhost] = useState(true);
  const durs = useMemo(() => sim.stages.map((s) => s.dur), [sim]);
  const total = durs.reduce((a, b) => a + b, 0);

  useEffect(() => {
    setPlaying(true);
    setResetKey((k) => k + 1);
    setSeek(undefined);
    setTick({ stage: 0, t: 0, total, gas: 0.5 });
    setGas(0.5);
    setGhost(sim.view.opacity < 1);
  }, [sim, total]);

  const onTick = useCallback((t: SimTick) => setTick((o) => (o.stage === t.stage && Math.abs(o.t - t.t) < 0.05 && Math.abs(o.gas - t.gas) < 0.004 ? o : t)), []);
  const stage = sim.stages[Math.min(tick.stage, sim.stages.length - 1)];
  // spesies tanpa gelembung renang → gunakan ikan nila untuk simulasi ini
  const spReal = speciesById(species);
  const fishId = sim.id === 'gelembung' && spReal.absent['gelembung-renang'] ? 'nila' : species;
  const reset = () => { setResetKey((k) => k + 1); setPlaying(false); setTick({ stage: 0, t: 0, total, gas: 0.5 }); setGas(0.5); };
  const jump = (i: number) => setSeek({ t: durs.slice(0, i).reduce((a, b) => a + b, 0) + 0.01, key: Date.now() });
  const g = playing ? tick.gas : gas;
  const state = g > 0.56 ? 'naik' : g < 0.44 ? 'turun' : 'melayang';

  return (
    <div>
      <PageHead icon={<MonitorPlay className="size-8" />} title="Simulasi Interaktif" sub="Jalankan, jeda, dan ulangi simulasi untuk melihat cara kerja tubuh ikan. Model tetap dapat diputar dan diperbesar selama simulasi berjalan." />

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6" role="tablist" aria-label="Pilih simulasi">
        {SIMS.map((s) => {
          const I = ICON[s.id];
          const on = s.id === sim.id;
          return (
            <button key={s.id} role="tab" aria-selected={on} onClick={() => go('simulasi', s.id)}
              className={cn('lift flex min-h-[64px] items-center gap-2 rounded-2xl border p-2.5 text-left text-sm leading-tight font-extrabold', on ? 'border-white bg-gradient-to-b from-[#6fe6ff] to-[#159fef] text-[#032049]' : 'glass-soft text-white')}>
              <I className="size-6 shrink-0" />
              {s.judul}
            </button>
          );
        })}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_370px]">
        <section className="viewer overflow-hidden" aria-label={`Simulasi ${sim.judul}`}>
          <div className="relative h-[430px] sm:h-[540px]">
            {sim.kind === '2d' ? (
              <GillExchange playing={playing} speed={speed} resetKey={resetKey} durs={durs} seek={seek} onTick={onTick} />
            ) : (
              <FishStage
                speciesId={fishId}
                internal={sim.view.internal}
                cut={sim.view.internal ? (ghost ? 0 : 1) : 0}
                opacity={sim.view.internal && ghost ? Math.min(sim.view.opacity, 0.22) : 1}
                selected={stage.part ?? null}
                swim={stage.swim ?? sim.view.swim}
                flexMul={stage.flex}
                pose={stage.pose}
                sim={{ id: sim.id, playing, speed, resetKey, durs, seek, gas, onTick }}
                className="h-full w-full"
              />
            )}
            {sim.kind === '3d' && (
              <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-start gap-2">
                <div className="glass-soft max-w-[min(100%,440px)] bg-abyss/70 px-3 py-2 backdrop-blur">
                  <p className="text-xs font-bold text-aqua uppercase">Tahap {tick.stage + 1} dari {sim.stages.length}</p>
                  <p className="text-lg leading-tight font-extrabold">{stage.judul}</p>
                </div>
                {sim.id === 'gelembung' && (
                  <div className="glass-soft ml-auto flex items-center gap-2 bg-abyss/70 px-3 py-2 font-extrabold backdrop-blur">
                    {state === 'naik' ? <ArrowUp className="size-5 text-sun" /> : state === 'turun' ? <ArrowDown className="size-5 text-coral" /> : <Waves className="size-5 text-aqua" />}
                    Ikan {state}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-aqua/30 bg-abyss/50 p-3">
            <button className="btn btn-sun min-w-[110px]" onClick={() => setPlaying((v) => !v)} aria-label={playing ? 'Jeda simulasi' : 'Jalankan simulasi'}>
              {playing ? <><Pause className="size-5" /> Pause</> : <><Play className="size-5" /> Play</>}
            </button>
            <button className="btn" onClick={reset}><RotateCcw className="size-5" /> Reset</button>
            <div className="flex items-center gap-1" role="group" aria-label="Kecepatan simulasi">
              {[0.5, 1, 2].map((v) => (
                <button key={v} className="btn min-h-[40px] px-3 text-sm" aria-pressed={speed === v} onClick={() => setSpeed(v)}>{v}×</button>
              ))}
            </div>
            {sim.kind === '3d' && sim.view.internal && (
              <button className="btn min-h-[40px] px-3 text-sm" aria-pressed={ghost} onClick={() => setGhost((v) => !v)}>{ghost ? 'Tampilan transparan' : 'Tampilan potongan'}</button>
            )}
            <div className="ml-auto min-w-[120px] flex-1 sm:max-w-[240px]">
              <div className="h-2.5 overflow-hidden rounded-full bg-navy" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((tick.t / total) * 100)} aria-label="Kemajuan simulasi">
                <div className="h-full rounded-full bg-gradient-to-r from-aqua to-sun" style={{ width: `${(tick.t / total) * 100}%` }} />
              </div>
            </div>
          </div>
        </section>

        <aside className="glass space-y-3 p-4">
          <div>
            <h3 className="text-2xl leading-tight font-extrabold">{sim.judul}</h3>
            <p className="text-foam/90">{sim.tujuan}</p>
          </div>
          {sim.kind === '3d' && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-foam/80">Model:</span>
              <SpeciesSelect value={species} onChange={setSpecies} />
            </div>
          )}
          {fishId !== species && <Callout tone="coral" title="Catatan">{spReal.nama} tidak memiliki gelembung renang, sehingga simulasi ini memakai model ikan nila.</Callout>}

          {sim.id === 'gelembung' && (
            <div className="glass-soft p-3">
              <label htmlFor="gas" className="flex items-center justify-between font-extrabold">Volume gas gelembung renang <span className="text-sun">{Math.round(g * 100)}%</span></label>
              <input id="gas" type="range" min={0.05} max={0.95} step={0.01} value={g} onChange={(e) => { setPlaying(false); setGas(+e.target.value); }} />
              <p className="text-sm text-foam/85">Geser untuk mengatur sendiri (simulasi otomatis dijeda). Massa jenis tubuh {state === 'naik' ? 'lebih kecil dari' : state === 'turun' ? 'lebih besar dari' : 'sama dengan'} air → ikan <b>{state}</b>.</p>
            </div>
          )}

          <ol className="space-y-2">
            {sim.stages.map((s, i) => {
              const on = i === tick.stage;
              return (
                <li key={s.judul}>
                  <button onClick={() => jump(i)} aria-current={on ? 'step' : undefined}
                    className={cn('w-full rounded-2xl border p-2.5 text-left transition', on ? 'border-sun bg-sun/15 shadow-[0_0_18px_rgba(255,200,60,.3)]' : 'border-aqua/25 bg-navy/50 hover:border-aqua/70')}>
                    <span className="flex items-center gap-2 font-extrabold">
                      <span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-sm', on ? 'bg-sun text-[#3b2500]' : 'bg-sea text-white')}>{i + 1}</span>
                      {s.judul}
                    </span>
                    {on && <span className="mt-1 block text-[0.95rem] leading-relaxed text-foam">{s.teks}</span>}
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-foam">
            {sim.legenda.map(([c, l]) => (
              <span key={l} className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full border border-white/60" style={{ background: c }} />{l}</span>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
