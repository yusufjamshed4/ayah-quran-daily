import { Link } from 'react-router-dom';

export default function SurahCard({ surah }) {
  return (
    <Link to={`/quran/${surah.number}`}
      className="card p-4 flex items-start gap-4 hover:border-charcoal/40 transition group">
      <span className="w-10 h-10 shrink-0 rounded-full bg-bg border border-border grid place-items-center text-xs font-medium text-darkgrey group-hover:bg-charcoal group-hover:text-white transition">
        {surah.number}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-medium truncate">{surah.englishName}</h3>
          <span className="arabic text-lg text-darkgrey shrink-0">{surah.name.replace('سُورَةُ ', '')}</span>
        </div>
        <p className="text-xs text-muted mt-1 truncate">{surah.englishNameTranslation}</p>
        <p className="text-[11px] text-muted mt-1">
          {surah.numberOfAyahs} Ayahs · {surah.revelationType}
        </p>
      </div>
    </Link>
  );
}
