import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchDailyAyah } from '../lib/quran';
import { usePlayer } from '../context/PlayerContext';
import { useAppData } from '../context/AppDataContext';
import { Button, Spinner, Icon } from '../components/ui';

export default function DailyAyah() {
  const [ayah, setAyah] = useState(null);
  const [error, setError] = useState('');
  const player = usePlayer();
  const data = useAppData();

  useEffect(() => {
    fetchDailyAyah().then(setAyah).catch(e => setError(e.message));
  }, []);

  if (error) return <div className="container-x py-16 text-red-600">{error}</div>;
  if (!ayah) return <Spinner label="Loading today's Ayah…" />;

  const bookmarked = data.isBookmarked(ayah.surah.number, ayah.numberInSurah);

  return (
    <div className="container-x py-10 max-w-3xl">
      <p className="text-xs tracking-[0.3em] text-muted">DAILY AYAH</p>
      <h1 className="text-3xl font-semibold mt-2">Today’s Reflection</h1>
      <article className="card p-6 md:p-10 mt-8">
        <p className="arabic text-3xl md:text-4xl leading-[2.4]">{ayah.text}</p>
        <p className="mt-6 text-darkgrey leading-relaxed md:text-lg">{ayah.translation}</p>
        <p className="mt-4 text-sm text-muted">
          {ayah.surah.englishName} · Ayah {ayah.numberInSurah}
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Button
            onClick={() =>
              player.playFromSurah(
                {
                  number: ayah.surah.number,
                  englishName: ayah.surah.englishName,
                  name: ayah.surah.name,
                  ayahs: [
                    {
                      numberInSurah: ayah.numberInSurah,
                      number: ayah.number,
                      text: ayah.text,
                      translation: ayah.translation,
                    },
                  ],
                },
                0
              )
            }
          >
            <Icon name="play" className="w-4 h-4" /> Play Ayah
          </Button>
          <Button variant="secondary" onClick={() => data.toggleBookmark(ayah.surah.number, ayah.numberInSurah)}>
            <Icon name={bookmarked ? 'bookmarkFilled' : 'bookmark'} className="w-4 h-4" />
            {bookmarked ? 'Bookmarked' : 'Bookmark'}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              const url = `${window.location.origin}/quran/${ayah.surah.number}`;
              if (navigator.share) navigator.share({ title: 'Daily Ayah', text: ayah.translation, url });
              else navigator.clipboard?.writeText(`${ayah.translation}\n${url}`);
            }}
          >
            <Icon name="share" className="w-4 h-4" /> Share
          </Button>
          <Link to={`/quran/${ayah.surah.number}`}>
            <Button variant="ghost">Read in Surah</Button>
          </Link>
        </div>
      </article>
    </div>
  );
}
