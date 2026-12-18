import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchSurahList } from '../lib/quran';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { Button, EmptyState } from '../components/ui';

export default function Bookmarks() {
  const data = useAppData();
  const { user } = useAuth();
  const [list, setList] = useState([]);

  useEffect(() => {
    fetchSurahList().then(setList).catch(() => {});
  }, []);

  const name = (n) => list.find(s => s.number === n)?.englishName || `Surah ${n}`;

  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-semibold">Bookmarks</h1>
      {!user && (
        <p className="mt-3 text-sm text-muted">
          You are not signed in. Bookmarks are saved on this device only. Sign in to sync across devices.
        </p>
      )}
      {data.bookmarks.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No bookmarks yet">
            Open any Surah and tap the bookmark icon.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {data.bookmarks.map(b => (
            <div
              key={`${b.surah_number}-${b.ayah_number}`}
              className="card p-4 flex items-center justify-between gap-3"
            >
              <Link to={`/quran/${b.surah_number}`} className="min-w-0">
                <p className="font-medium">
                  {name(b.surah_number)} · Ayah {b.ayah_number}
                </p>
                <p className="text-xs text-muted">
                  {b.created_at ? new Date(b.created_at).toLocaleDateString() : ''}
                </p>
              </Link>
              <Button
                variant="ghost"
                onClick={() => data.toggleBookmark(b.surah_number, b.ayah_number)}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
