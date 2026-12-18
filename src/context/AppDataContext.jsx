import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from './AuthContext';

const GUEST_KEY = 'ayah_guest_v1';
const DEFAULT_SETTINGS = {
  arabic_font_size: 28,
  translation_enabled: true,
  autoplay_enabled: true,
  repeat_ayah: false,
  repeat_surah: false,
  preferred_reciter: 'ar.abdurrahmaansudais',
  notification_preferences: {},
  theme: 'light',
};

function readGuest() {
  try { return JSON.parse(localStorage.getItem(GUEST_KEY) || '{}'); } catch { return {}; }
}
function writeGuest(data) {
  try { localStorage.setItem(GUEST_KEY, JSON.stringify(data)); } catch {}
}

const DataCtx = createContext(null);
export const useAppData = () => useContext(DataCtx);

export function AppDataProvider({ children }) {
  const { user, isConfigured } = useAuth();
  const [bookmarks, setBookmarks] = useState([]);
  const [progress, setProgress] = useState(null);
  const [history, setHistory] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      if (user && isConfigured) {
        const [b, p, h, s] = await Promise.all([
          supabase.from('bookmarks').select('*').eq('user_id', user.id),
          supabase.from('reading_progress').select('*').eq('user_id', user.id).maybeSingle(),
          supabase.from('reading_history').select('*').eq('user_id', user.id).order('accessed_at', { ascending: false }).limit(40),
          supabase.from('user_settings').select('*').eq('user_id', user.id).maybeSingle(),
        ]);
        if (!active) return;
        setBookmarks(b.data || []);
        setProgress(p.data || null);
        setHistory(h.data || []);
        setSettings({ ...DEFAULT_SETTINGS, ...(s.data || {}) });
        const guest = readGuest();
        setRecentlyPlayed(guest.recentlyPlayed || []);
      } else {
        const g = readGuest();
        if (!active) return;
        setBookmarks(g.bookmarks || []);
        setProgress(g.progress || null);
        setHistory(g.history || []);
        setSettings({ ...DEFAULT_SETTINGS, ...(g.settings || {}) });
        setRecentlyPlayed(g.recentlyPlayed || []);
      }
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, [user, isConfigured]);

  const persistGuest = useCallback((patch) => {
    writeGuest({ ...readGuest(), ...patch });
  }, []);

  const toggleBookmark = useCallback(async (surahNumber, ayahNumber) => {
    const exists = bookmarks.some(b => b.surah_number === surahNumber && b.ayah_number === ayahNumber);
    if (user && isConfigured) {
      if (exists) {
        await supabase.from('bookmarks').delete()
          .eq('user_id', user.id).eq('surah_number', surahNumber).eq('ayah_number', ayahNumber);
        setBookmarks(prev => prev.filter(b => !(b.surah_number === surahNumber && b.ayah_number === ayahNumber)));
      } else {
        const { data } = await supabase.from('bookmarks')
          .insert({ user_id: user.id, surah_number: surahNumber, ayah_number: ayahNumber }).select().single();
        if (data) setBookmarks(prev => [...prev, data]);
      }
    } else {
      const next = exists
        ? bookmarks.filter(b => !(b.surah_number === surahNumber && b.ayah_number === ayahNumber))
        : [...bookmarks, { surah_number: surahNumber, ayah_number: ayahNumber, created_at: new Date().toISOString() }];
      setBookmarks(next); persistGuest({ bookmarks: next });
    }
  }, [bookmarks, user, isConfigured, persistGuest]);

  const saveProgress = useCallback(async (surahNumber, ayahNumber) => {
    const p = { surah_number: surahNumber, ayah_number: ayahNumber, updated_at: new Date().toISOString() };
    setProgress(p);
    if (user && isConfigured) {
      await supabase.from('reading_progress').upsert({ user_id: user.id, ...p });
    } else {
      persistGuest({ progress: p });
    }
  }, [user, isConfigured, persistGuest]);

  const addHistory = useCallback(async (surahNumber, ayahNumber) => {
    const entry = { surah_number: surahNumber, ayah_number: ayahNumber, accessed_at: new Date().toISOString() };
    setHistory(prev => [entry, ...prev].slice(0, 40));
    if (user && isConfigured) {
      await supabase.from('reading_history').insert({ user_id: user.id, ...entry });
    } else {
      persistGuest({ history: [entry, ...(readGuest().history || [])].slice(0, 40) });
    }
  }, [user, isConfigured, persistGuest]);

  const updateSettings = useCallback(async (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    if (user && isConfigured) {
      await supabase.from('user_settings').upsert({ user_id: user.id, ...next, updated_at: new Date().toISOString() });
    } else {
      persistGuest({ settings: next });
    }
  }, [settings, user, isConfigured, persistGuest]);

  const addRecentlyPlayed = useCallback((surahNumber) => {
    const entry = { surah_number: surahNumber, played_at: new Date().toISOString() };
    setRecentlyPlayed(prev => {
      const next = [entry, ...prev.filter(r => r.surah_number !== surahNumber)].slice(0, 10);
      persistGuest({ recentlyPlayed: next });
      return next;
    });
  }, [persistGuest]);

  const isBookmarked = useCallback(
    (surahNumber, ayahNumber) => bookmarks.some(b => b.surah_number === surahNumber && b.ayah_number === ayahNumber),
    [bookmarks]
  );

  return (
    <DataCtx.Provider value={{
      bookmarks, progress, history, settings, recentlyPlayed, loading,
      toggleBookmark, saveProgress, addHistory, updateSettings,
      addRecentlyPlayed, isBookmarked,
    }}>
      {children}
    </DataCtx.Provider>
  );
}
