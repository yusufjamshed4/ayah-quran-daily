import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchDailyAyah, fetchSurahList } from '../lib/quran';
import { useAppData } from '../context/AppDataContext';
import { Button, Spinner, Icon } from '../components/ui';
import SurahCard from '../components/SurahCard';

const POPULAR = [1, 2, 18, 36, 55, 67, 112];

export default function Home() {
  const data = useAppData();
  const [daily, setDaily] = useState(null);
  const [dailyError, setDailyError] = useState('');
  const [popular, setPopular] = useState([]);

  useEffect(() => {
    fetchDailyAyah().then(setDaily).catch(e => setDailyError(e.message));
    fetchSurahList().then(list => {
      setPopular(POPULAR.map(n => list.find(s => s.number === n)).filter(Boolean));
    }).catch(() => {});
  }, []);

  return (
    <>
      <section className="bg-charcoal text-white relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, #fff 1px, transparent 1px), radial-gradient(circle at 80% 70%, #fff 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="container-x py-20 md:py-28 relative">
          <p className="text-xs tracking-[0.3em] text-white/50 mb-6">QURAN DAILY</p>
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight max-w-2xl leading-[1.1]">
            Reconnect With The Quran.
          </h1>
          <p className="mt-6 text-white/70 max-w-xl md:text-lg">
            Read, listen, and reflect on the words of Allah — one Ayah at a time.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/quran"><Button variant="light">Start Reading</Button></Link>
            <Link to="/quran">
              <Button variant="secondary" className="border-white/30 text-white hover:border-white">
                Explore Quran
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <div className="container-x -mt-10 relative z-10">
        <section className="card p-6 md:p-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold">Daily Ayah</h2>
            <Link to="/daily" className="text-sm text-muted hover:text-charcoal">Open page →</Link>
          </div>
          {dailyError && <p className="text-sm text-red-600">{dailyError}</p>}
          {!daily && !dailyError && <Spinner />}
          {daily && (
            <div className="space-y-5">
              <p className="arabic text-2xl md:text-3xl leading-[2.4] text-charcoal">{daily.text}</p>
              <p className="text-darkgrey md:text-lg leading-relaxed">{daily.translation}</p>
              <p className="text-sm text-muted">
                {daily.surah.englishName} · Ayah {daily.numberInSurah}
              </p>
              <div className="flex flex-wrap gap-2">
                <Link to={`/quran/${daily.surah.number}`}>
                  <Button variant="secondary">Read in Surah</Button>
                </Link>
                <Link to="/daily">
                  <Button variant="ghost"><Icon name="play" className="w-4 h-4" /> Listen</Button>
                </Link>
              </div>
            </div>
          )}
        </section>

        <section className="grid gap-4 md:grid-cols-3 mt-8">
          <div className="card p-6">
            <p className="text-xs tracking-widest text-muted mb-2">CONTINUE READING</p>
            {data.progress ? (
              <>
                <p className="font-medium">Surah {data.progress.surah_number}</p>
                <p className="text-sm text-muted">Ayah {data.progress.ayah_number}</p>
                <Link to={`/quran/${data.progress.surah_number}`} className="inline-block mt-4">
                  <Button variant="secondary">Resume</Button>
                </Link>
              </>
            ) : (
              <p className="text-sm text-muted">Start reading and your position will appear here.</p>
            )}
          </div>
          <div className="card p-6">
            <p className="text-xs tracking-widest text-muted mb-2">YOUR BOOKMARKS</p>
            <p className="text-3xl font-semibold">{data.bookmarks.length}</p>
            <Link to="/bookmarks" className="text-sm text-muted hover:text-charcoal mt-3 inline-block">
              View bookmarks →
            </Link>
          </div>
          <div className="card p-6">
            <p className="text-xs tracking-widest text-muted mb-2">RECENTLY PLAYED</p>
            {data.recentlyPlayed.length ? (
              <ul className="space-y-2 text-sm">
                {data.recentlyPlayed.slice(0, 3).map(r => (
                  <li key={r.surah_number}>
                    <Link to={`/quran/${r.surah_number}`} className="hover:underline">
                      Surah {r.surah_number}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Surahs you listen to will appear here.</p>
            )}
          </div>
        </section>

        <section className="mt-12">
          <div className="flex items-end justify-between mb-5">
            <h2 className="text-xl font-semibold">Popular Surahs</h2>
            <Link to="/quran" className="text-sm text-muted hover:text-charcoal">All 114 →</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {popular.map(s => <SurahCard key={s.number} surah={s} />)}
          </div>
        </section>

        <section className="mt-12 card p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="font-semibold">Daily Quran Reminder</h2>
            <p className="text-sm text-muted mt-1">
              Enable gentle reminders in Settings. Notifications are sent only after you grant browser permission and while the site is open.
            </p>
          </div>
          <Link to="/settings"><Button variant="secondary">Notification settings</Button></Link>
        </section>
      </div>
    </>
  );
                }
