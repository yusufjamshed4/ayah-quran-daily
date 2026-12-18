import { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { usePlayer } from '../context/PlayerContext';
import { RECITERS } from '../lib/quran';
import { Button } from '../components/ui';

export default function Settings() {
  const data = useAppData();
  const p = usePlayer();
  const s = data.settings;
  const [note, setNote] = useState('');

  const set = (patch) => data.updateSettings(patch);

  const setPlayer = (patch) => {
    if (patch.repeat_ayah !== undefined) p.setRepeatAyah(patch.repeat_ayah);
    if (patch.repeat_surah !== undefined) p.setRepeatSurah(patch.repeat_surah);
    if (patch.autoplay_enabled !== undefined) p.setAutoPlayNext(patch.autoplay_enabled);
    if (patch.preferred_reciter !== undefined) p.setReciter(patch.preferred_reciter);
    set(patch);
  };

  const enableReminder = async () => {
    if (!('Notification' in window)) {
      return setNote('This browser does not support notifications.');
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      set({
        notification_preferences: {
          ...(s.notification_preferences || {}),
          dailyReminder: true,
        },
      });
      new Notification('AYAH — Quran Daily', {
        body: 'Daily reminder enabled. Reminders appear while AYAH is open.',
      });
    } else {
      setNote('Notification permission was not granted.');
    }
  };

  return (
    <div className="container-x py-10 max-w-2xl">
      <h1 className="text-3xl font-semibold">Settings</h1>

      <div className="card p-6 mt-6 space-y-5">
        <div>
          <label className="text-sm font-medium">
            Arabic font size: {s.arabic_font_size}px
          </label>
          <input
            type="range"
            min="20"
            max="48"
            value={s.arabic_font_size}
            onChange={e => set({ arabic_font_size: Number(e.target.value) })}
            className="w-full mt-2 accent-charcoal"
          />
        </div>

        <label className="flex items-center justify-between text-sm">
          Show English translation
          <input
            type="checkbox"
            checked={s.translation_enabled}
            onChange={e => set({ translation_enabled: e.target.checked })}
          />
        </label>

        <label className="flex items-center justify-between text-sm">
          Autoplay next Ayah/Surah
          <input
            type="checkbox"
            checked={s.autoplay_enabled}
            onChange={e => setPlayer({ autoplay_enabled: e.target.checked })}
          />
        </label>

        <label className="flex items-center justify-between text-sm">
          Repeat current Ayah
          <input
            type="checkbox"
            checked={s.repeat_ayah}
            onChange={e => setPlayer({ repeat_ayah: e.target.checked })}
          />
        </label>

        <label className="flex items-center justify-between text-sm">
          Repeat Surah
          <input
            type="checkbox"
            checked={s.repeat_surah}
            onChange={e => setPlayer({ repeat_surah: e.target.checked })}
          />
        </label>

        <div>
          <label className="text-sm font-medium">Preferred reciter</label>
          <select
            value={s.preferred_reciter}
            onChange={e => setPlayer({ preferred_reciter: e.target.value })}
            className="mt-2 w-full px-3 py-2.5 rounded-xl border border-border bg-surface"
          >
            {RECITERS.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>

        <div className="border-t border-border pt-5">
          <p className="font-medium text-sm">Daily reminder</p>
          <p className="text-xs text-muted mt-1">
            Notifications require browser permission and only appear while AYAH is open.
          </p>
          <Button variant="secondary" className="mt-3" onClick={enableReminder}>
            Enable notifications
          </Button>
          {s.notification_preferences?.dailyReminder && (
            <p className="text-xs text-green-700 mt-2">Reminder preference saved.</p>
          )}
        </div>

        <div className="border-t border-border pt-5">
          <p className="text-sm font-medium">Theme</p>
          <p className="text-xs text-muted mt-1">
            AYAH uses the premium monochrome light theme by default.
          </p>
        </div>

        {note && <p className="text-xs text-amber-700">{note}</p>}
      </div>
    </div>
  );
}
