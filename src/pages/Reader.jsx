import { useEffect, useRef, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchSurah } from '../lib/quran';
import { usePlayer } from '../context/PlayerContext';
import { useAppData } from '../context/AppDataContext';
import { Button, Spinner, Icon } from '../components/ui';

export default function Reader() {
  const { surahNumber } = useParams();
  const n = Number(surahNumber);
  const player = usePlayer();
  const data = useAppData();

  const [surah, setSurah] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [fontSize, setFontSize] = useState(data.settings.arabic_font_size || 28);
  const [showTranslation, setShowTranslation] = useState(data.settings.translation_enabled !== false);
  const ayahRefs = useRef({});

  useEffect(() => {
    setSurah(null);
    setError('');
    fetchSurah(n).then(s => {
      setSurah(s);
      data.saveProgress(n, data.progress?.surah_number === n ? data.progress.ayah_number : 1);
      data.addHistory(n, 1);
    }).catch(e => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  useEffect(() => {
    setFontSize(data.settings.arabic_font_size || 28);
    setShowTranslation(data.settings.translation_enabled !== false);
  }, [data.settings.arabic_font_size, data.settings.translation_enabled]);

  const isPlayingThis = player.currentSurah?.number === n;
  useEffect(() => {
    if (!isPlayingThis) return;
    const el = ayahRefs.current[player.currentAyahIndex];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [player.currentAyahIndex, isPlayingThis]);

  const filtered = useMemo(() => {
    if (!surah) return [];
    const term = q.trim().toLowerCase();
    if (!term) return surah.ayahs;
    return surah.ayahs.filter(a =>
      a.translation.toLowerCase().includes(term) ||
      a.text.includes(q) ||
      String(a.numberInSurah) === term
    );
  }, [surah, q]);

  const changeFont = (delta) => {
    const next = Math.min(48, Math.max(20, fontSize + delta));
    setFontSize(next);
    data.updateSettings({ arabic_font_size: next });
  };

  const toggleTranslation = () => {
    const next = !showTranslation;
    setShowTranslation(next);
    data.updateSettings({ translation_enabled: next });
  };

  if (error) {
    return (
      <div className="container-x py-16">
        <p className="text-red-600">{error}</p>
        <Link to="/quran" className="underline">Back to Surahs</Link>
      </div>
    );
  }
  if (!surah) return <Spinner label="Loading the Surah…" />;

  return (
    <div className="container-x py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/quran" className="text-sm text-muted hover:text-charcoal">← All Surahs</Link>
        <div className="flex gap-2">
          <Link to={`/quran/${Math.max(1, n - 1)}`}><Button variant="ghost" className="text-xs">Previous Surah</Button></Link>
          <Link to={`/quran/${Math.min(114, n + 1)}`}><Button variant="ghost" className="text-xs">Next Surah</Button></Link>
        </div>
      </div>

      <header className="mt-6 card p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs tracking-widest text-muted">SURAH {surah.number}</p>
            <h1 className="text-2xl md:text-3xl font-semibold mt-1">{surah.englishName}</h1>
            <p className="text-sm text-muted">
              {surah.englishNameTranslation} · {surah.numberOfAyahs} Ayahs · {surah.revelationType}
            </p>
          </div>
          <p className="arabic text-3xl md:text-4xl text-charcoal">{surah.name}</p>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Button onClick={() => player.playFromSurah(surah, 0)}>
            <Icon name="play" className="w-4 h-4" /> Play Surah
          </Button>
          <Button variant="secondary" onClick={() => changeFont(-2)} aria-label="Decrease Arabic font size">A−</Button>
          <Button variant="secondary" onClick={() => changeFont(2)} aria-label="Increase Arabic font size">A+</Button>
          <Button variant="ghost" onClick={toggleTranslation}>
            {showTranslation ? 'Hide translation' : 'Show translation'}
          </Button>
          <label className="relative ml-auto">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search ayah…"
              className="pl-9 pr-4 py-2 rounded-full border border-border bg-bg text-sm outline-none focus:border-charcoal w-44"
            />
          </label>
        </div>
      </header>

      <section className="mt-6 space-y-4">
        {filtered.map((ayah) => {
          const index = surah.ayahs.findIndex(a => a.numberInSurah === ayah.numberInSurah);
          const active = isPlayingThis && player.currentAyahIndex === index;
          const bookmarked = data.isBookmarked(n, ayah.numberInSurah);
          return (
            <article
              key={ayah.numberInSurah}
              id={`ayah-${ayah.numberInSurah}`}
              ref={el => { if (el) ayahRefs.current[index] = el; }}
              className={`card p-5 md:p-6 transition ${active ? 'border-accent bg-[#FBF8F2]' : ''}`}
            >
              <div className="flex items-start justify-between gap-4">
                <span className={`w-8 h-8 shrink-0 rounded-full grid place-items-center text-xs font-medium ${
                  active ? 'bg-charcoal text-white' : 'bg-bg border border-border text-darkgrey'
                }`}>
                  {ayah.numberInSurah}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => player.playFromSurah(surah, index)}
                    aria-label={`Play ayah ${ayah.numberInSurah}`}
                    className="p-2 rounded-full hover:bg-bg text-darkgrey"
                  >
                    <Icon name="play" className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => data.toggleBookmark(n, ayah.numberInSurah)}
                    aria-label="Bookmark ayah"
                    className={`p-2 rounded-full hover:bg-bg ${bookmarked ? 'text-accent' : 'text-darkgrey'}`}
                  >
                    <Icon name={bookmarked ? 'bookmarkFilled' : 'bookmark'} className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => navigator.clipboard?.writeText(`${ayah.text}\n\n${ayah.translation}\n— ${surah.englishName} ${n}:${ayah.numberInSurah}`)}
                    aria-label="Copy ayah"
                    className="p-2 rounded-full hover:bg-bg text-darkgrey"
                  >
                    <Icon name="copy" className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      const url = `${window.location.origin}/quran/${n}#ayah-${ayah.numberInSurah}`;
                      if (navigator.share) navigator.share({ title: `Quran ${n}:${ayah.numberInSurah}`, text: ayah.translation, url });
                      else navigator.clipboard?.writeText(url);
                    }}
                    aria-label="Share ayah"
                    className="p-2 rounded-full hover:bg-bg text-darkgrey"
                  >
                    <Icon name="share" className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="arabic mt-4" style={{ fontSize: `${fontSize}px` }}>{ayah.text}</p>
              {showTranslation && (
                <p className="mt-4 text-darkgrey leading-relaxed md:text-lg">{ayah.translation}</p>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
