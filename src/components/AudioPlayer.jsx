import { usePlayer } from '../context/PlayerContext';
import { Icon } from './ui';

function fmt(s) {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export default function AudioPlayer() {
  const p = usePlayer();
  if (!p.currentSurah) return null;

  const ayah = p.currentSurah.ayahs[p.currentAyahIndex];
  const max = p.duration > 0 ? p.duration : 1;

  return (
    <div className="fixed bottom-[64px] md:bottom-4 left-0 right-0 z-50 px-2 md:px-4">
      <div className="mx-auto max-w-3xl bg-charcoal text-white rounded-2xl shadow-xl border border-white/10 overflow-hidden">
        <div className="px-3.5 py-2.5 flex flex-col gap-2">
          {/* Row 1: Surah/Ayah + Translation + Controls */}
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-white/60 truncate">
                {p.currentSurah.englishName} · Ayah {ayah?.numberInSurah}
              </p>
              <p className="text-xs sm:text-sm font-medium truncate">
                {ayah?.translation || '—'}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button onClick={p.prevAyah} aria-label="Previous ayah" className="p-2 hover:bg-white/10 rounded-full">
                <Icon name="prev" className="w-4 h-4" />
              </button>
              <button
                onClick={p.togglePlay}
                aria-label={p.isPlaying ? 'Pause' : 'Play'}
                className="w-10 h-10 grid place-items-center bg-white text-charcoal rounded-full"
              >
                <Icon name={p.isPlaying ? 'pause' : 'play'} className="w-5 h-5" />
              </button>
              <button onClick={p.nextAyah} aria-label="Next ayah" className="p-2 hover:bg-white/10 rounded-full">
                <Icon name="next" className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Row 2: Unified Progress + Duration + Repeat + Desktop Volume */}
          <div className="flex items-center gap-2 text-[11px] text-white/70">
            <span className="w-9 text-right tabular-nums">{fmt(p.progress)}</span>

            <input
              type="range"
              min="0"
              max={max}
              step="0.1"
              value={Math.min(p.progress, max)}
              onChange={e => p.seek(Number(e.target.value))}
              aria-label="Audio progress"
              className="flex-1 h-1.5 accent-[#B8A88A] cursor-pointer"
            />

            <span className="w-9 tabular-nums">{fmt(p.duration)}</span>

            <button
              onClick={() => p.setRepeatAyah(!p.repeatAyah)}
              aria-label="Repeat ayah"
              className={`p-1.5 rounded-full ml-1 ${p.repeatAyah ? 'bg-accent text-charcoal' : 'hover:bg-white/10'}`}
            >
              <Icon name="repeat" className="w-3.5 h-3.5" />
            </button>

            <div className="hidden sm:flex items-center gap-1 ml-1">
              <Icon name="volume" className="w-3.5 h-3.5" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={p.volume}
                onChange={e => p.changeVolume(Number(e.target.value))}
                aria-label="Volume"
                className="w-16 h-1 accent-white"
              />
            </div>
          </div>
        </div>

        {p.error && <p className="px-4 pb-2 text-[11px] text-red-300">{p.error}</p>}
      </div>
    </div>
  );
}
