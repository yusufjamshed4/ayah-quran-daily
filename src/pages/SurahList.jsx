import { useEffect, useMemo, useState } from 'react';
import { fetchSurahList } from '../lib/quran';
import SurahCard from '../components/SurahCard';
import { Spinner, EmptyState, Icon } from '../components/ui';

export default function SurahList() {
  const [surahs, setSurahs] = useState([]);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSurahList().then(setSurahs).catch(e => setError(e.message));
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return surahs.filter(s => {
      const matchesQ =
        !term ||
        s.englishName.toLowerCase().includes(term) ||
        s.englishNameTranslation.toLowerCase().includes(term) ||
        s.name.includes(q) ||
        String(s.number) === term;
      const matchesFilter =
        filter === 'all' || s.revelationType.toLowerCase().includes(filter);
      return matchesQ && matchesFilter;
    });
  }, [surahs, q, filter]);

  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-semibold tracking-tight">The Quran</h1>
      <p className="text-muted mt-2">
        All 114 Surahs · Uthmani script · Sahih International translation
      </p>

      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <label className="relative flex-1">
          <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search surah name, meaning, or number…"
            className="w-full pl-9 pr-4 py-2.5 rounded-full border border-border bg-surface text-sm outline-none focus:border-charcoal"
          />
        </label>
        <div className="flex gap-2">
          {['all', 'meccan', 'medinan'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-xs border transition ${
                filter === f
                  ? 'bg-charcoal text-white border-charcoal'
                  : 'border-border text-darkgrey hover:border-charcoal'
              }`}
            >
              {f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-8 text-sm text-red-600">{error}</p>}
      {!surahs.length && !error && <Spinner label="Loading the Surahs…" />}
      {surahs.length > 0 && filtered.length === 0 && (
        <div className="mt-8"><EmptyState title="No Surahs match your search." /></div>
      )}
      <div className="grid gap-3 sm:grid-cols-2 mt-8">
        {filtered.map(s => <SurahCard key={s.number} surah={s} />)}
      </div>
    </div>
  );
}
