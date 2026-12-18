import { usePlayer } from '../context/PlayerContext';
import { Icon } from './ui';

function fmt(s) {
  if (!Number.isFinite(s)) return '0:00';
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export default function AudioPlayer() {
  const p = usePlayer();
  if (!p.currentSurah) return null;
  const ayah = p.currentSurah.ayahs[p.currentAyahIndex];
  const pct = p.duration ? (p.progress / p.duration) * 100 : 0;

  return (
    <div className="fixed bottom-[64px] md:bottom-0 left-0 right-0 z-50 md:z-40">
      <div className="mx-auto max-w-3xl md:mb-4 md:rounded-2xl bg-charcoal text-white shadow-xl border border-white/10">
        <div className="h-1 bg-white/15 cursor-pointer"
          onClick={e => {
            const r = e.currentTarget.getBoundingClientRect();
            p.seek(((e.clientX - r.left) / r.width) * p.duration);
          }}>
          <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
        </div>
        <div className="px-4 py-3 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-white/60 truncate">
              {p.currentSurah.englishName} · Ayah {ayah?.numberInSurah}
            </p>
            <p className="text-sm font-medium truncate">
              {ayah?.translation || '—'}
            </p>
            <p className="text-[10px] text-white/50 mt-0.5">
              {fmt(p.progress)} / {fmt(p.duration)}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={p.prevAyah} aria-label="Previous ayah" className="p-2 hover:bg-white/10 rounded-full"><Icon name="prev" /></button>
            <button onClick={p.togglePlay} aria-label={p.isPlaying ? 'Pause' : 'Play'}
              className="w-11 h-11 grid place-items-center bg-white text-charcoal rounded-full">
              <Icon name={p.isPlaying ? 'pause' : 'play'} />
            </button>
            <button onClick={p.nextAyah} aria-label="Next ayah" className="p-2 hover:bg-white/10 rounded-full"><Icon name="next" /></button>
          </div>
          <div className="hidden sm:flex items-center gap-1">
            <button onClick={() => p.setRepeatAyah(!p.repeatAyah)} aria-label="Repeat ayah"
              className={`p-2 rounded-full ${p.repeatAyah ? 'bg-accent text-charcoal' : 'hover:bg-white/10'}`}>
              <Icon name="repeat" />
            </button>
            <input type="range" min="0" max="1" step="0.01" value={p.volume}
              onChange={e => p.changeVolume(Number(e.target.value))}
              aria-label="Volume" className="w-20 accent-white" />
          </div>
        </div>
        {p.error && <p className="px-4 pb-2 text-[11px] text-red-300">{p.error}</p>}
      </div>
    </div>
  );
}
