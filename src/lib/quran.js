const API = 'https://api.alquran.cloud/v1';
const CACHE_KEY = 'ayah_quran_cache_v1';
const TTL = 24 * 60 * 60 * 1000;

const mem = new Map();

function readCache() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}'); } catch { return {}; }
}
function writeCache(obj) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(obj)); } catch {}
}
function cached(key) {
  if (mem.has(key)) return mem.get(key);
  const all = readCache();
  const hit = all[key];
  if (hit && Date.now() - hit.ts < TTL) { mem.set(key, hit.data); return hit.data; }
  return null;
}
function setCache(key, data) {
  mem.set(key, data);
  const all = readCache();
  all[key] = { ts: Date.now(), data };
  writeCache(all);
}

export const RECITERS = [
  { id: 'ar.abdurrahmaansudais', name: 'Sheikh Abdul Rahman Al-Sudais' },
  { id: 'ar.alafasy', name: 'Mishary Alafasy' },
  { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary' },
];

// EveryAyah audio URL: SSSAAA.mp3 (3-digit surah + 3-digit ayah)
export function audioUrl(surahNumber, ayahNumber, reciter = 'ar.abdurrahmaansudais') {
  const s = String(surahNumber).padStart(3, '0');
  const a = String(ayahNumber).padStart(3, '0');
  if (reciter === 'ar.abdurrahmaansudais') {
    return `https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps/${s}${a}.mp3`;
  }
  if (reciter === 'ar.alafasy') {
    return `https://everyayah.com/data/Alafasy_128kbps/${s}${a}.mp3`;
  }
  return `https://everyayah.com/data/Husary_128kbps/${s}${a}.mp3`;
}

export async function fetchSurahList() {
  const key = 'surah-list';
  const hit = cached(key);
  if (hit) return hit;
  const res = await fetch(`${API}/surah`);
  if (!res.ok) throw new Error('Could not load the surah list.');
  const json = await res.json();
  const data = json.data;
  setCache(key, data);
  return data;
}

export async function fetchSurah(surahNumber) {
  const key = `surah-${surahNumber}`;
  const hit = cached(key);
  if (hit) return hit;
  const res = await fetch(`${API}/surah/${surahNumber}/editions/quran-uthmani,en.sahih`);
  if (!res.ok) throw new Error(`Could not load Surah ${surahNumber}.`);
  const json = await res.json();
  const [ar, en] = json.data;
  if (!ar?.ayahs || !en?.ayahs || ar.ayahs.length !== en.ayahs.length) {
    throw new Error('The Quran data returned was incomplete. Please try again.');
  }
  const data = {
    number: ar.number,
    name: ar.name,
    englishName: ar.englishName,
    englishNameTranslation: ar.englishNameTranslation,
    revelationType: ar.revelationType,
    numberOfAyahs: ar.numberOfAyahs,
    ayahs: ar.ayahs.map((a, i) => ({
      numberInSurah: a.numberInSurah,
      number: a.number,
      text: a.text,
      translation: en.ayahs[i].text,
    })),
  };
  setCache(key, data);
  return data;
}

export async function fetchAyah(globalNumber) {
  const res = await fetch(`${API}/ayah/${globalNumber}/editions/quran-uthmani,en.sahih`);
  if (!res.ok) throw new Error('Could not load this ayah.');
  const json = await res.json();
  const [ar, en] = json.data;
  return {
    number: ar.number,
    numberInSurah: ar.numberInSurah,
    text: ar.text,
    translation: en.text,
    surah: ar.surah,
  };
}

function dailyGlobalNumber(date = new Date()) {
  const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  let x = seed;
  x = (x ^ 61) ^ (x >>> 16);
  x = x + (x << 3);
  x = x ^ (x >>> 4);
  x = Math.imul(x, 0x27d4eb2d);
  x = x ^ (x >>> 15);
  return (Math.abs(x) % 6236) + 1;
}

export async function fetchDailyAyah() {
  return fetchAyah(dailyGlobalNumber());
}
