import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { audioUrl, fetchSurah } from '../lib/quran';

const PlayerCtx = createContext(null);
export const usePlayer = () => useContext(PlayerCtx);

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const preloadRef = useRef(null);
  const stateRef = useRef({});
  const playIdRef = useRef(0);

  const [currentSurah, setCurrentSurah] = useState(null);
  const [currentAyahIndex, setCurrentAyahIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [repeatAyah, setRepeatAyah] = useState(false);
  const [repeatSurah, setRepeatSurah] = useState(false);
  const [autoPlayNext, setAutoPlayNext] = useState(true);
  const [reciter, setReciter] = useState('ar.abdurrahmaansudais');
  const [error, setError] = useState('');

  stateRef.current = {
    currentSurah, currentAyahIndex, repeatAyah, repeatSurah, autoPlayNext, reciter,
  };

  const preloadNext = useCallback((surah, index) => {
    if (!surah?.ayahs) return;
    const nextIdx = index + 1;
    if (nextIdx < surah.ayahs.length) {
      const nextAyah = surah.ayahs[nextIdx];
      const url = audioUrl(surah.number, nextAyah.numberInSurah, stateRef.current.reciter);
      if (!preloadRef.current) {
        preloadRef.current = new Audio();
        preloadRef.current.preload = 'auto';
      }
      preloadRef.current.src = url;
    } else if (stateRef.current.autoPlayNext && surah.number < 114) {
      fetchSurah(surah.number + 1).catch(() => {});
    }
  }, []);

  const playIndex = useCallback((index, surah = stateRef.current.currentSurah) => {
    if (!surah?.ayahs?.[index]) return;
    const audio = audioRef.current;
    if (!audio) return;

    const ayah = surah.ayahs[index];
    const token = ++playIdRef.current;

    setError('');
    setCurrentAyahIndex(index);
    setProgress(0);
    setDuration(0);

    audio.src = audioUrl(surah.number, ayah.numberInSurah, stateRef.current.reciter);
    const p = audio.play();

    if (p && p.then) {
      p.then(() => {
        if (playIdRef.current === token) setIsPlaying(true);
      }).catch(() => {
        if (playIdRef.current === token) {
          setError('Playback blocked. Tap play again.');
          setIsPlaying(false);
        }
      });
    }

    preloadNext(surah, index);
  }, [preloadNext]);

  const playFromSurah = useCallback((surah, index = 0) => {
    setCurrentSurah(surah);
    setCurrentAyahIndex(index);
    playIndex(index, surah);
  }, [playIndex]);

  const handleEnded = useCallback(() => {
    const {
      currentSurah: s, currentAyahIndex: idx,
      repeatAyah: ra, repeatSurah: rs, autoPlayNext: ap,
    } = stateRef.current;
    if (!s) return;

    if (ra) { playIndex(idx, s); return; }
    if (idx + 1 < s.ayahs.length) { playIndex(idx + 1, s); return; }
    if (rs) { playIndex(0, s); return; }

    if (ap && s.number < 114) {
      fetchSurah(s.number + 1).then(next => {
        setCurrentSurah(next);
        setCurrentAyahIndex(0);
        playIndex(0, next);
      }).catch(() => setIsPlaying(false));
      return;
    }
    setIsPlaying(false);
  }, [playIndex]);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = volume;
    audioRef.current = audio;

    const onTime = () => setProgress(audio.currentTime || 0);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnd = () => handleEnded();
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      setError('Audio is unavailable right now. Trying next...');
      setIsPlaying(false);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('durationchange', onMeta);
    audio.addEventListener('ended', onEnd);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('durationchange', onMeta);
      audio.removeEventListener('ended', onEnd);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
  }, [handleEnded]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !stateRef.current.currentSurah) return;
    if (audio.paused) {
      audio.play().then(() => setIsPlaying(true)).catch(() => setError('Tap play again to start.'));
    } else {
      audio.pause();
    }
  }, []);

  const nextAyah = useCallback(() => {
    const { currentSurah: s, currentAyahIndex: idx } = stateRef.current;
    if (!s || idx + 1 >= s.ayahs.length) return;
    playIndex(idx + 1, s);
  }, [playIndex]);

  const prevAyah = useCallback(() => {
    const { currentSurah: s, currentAyahIndex: idx } = stateRef.current;
    if (!s || idx === 0) return;
    playIndex(idx - 1, s);
  }, [playIndex]);

  const seek = useCallback((t) => {
    const audio = audioRef.current;
    if (audio && Number.isFinite(t)) {
      audio.currentTime = t;
      setProgress(t);
    }
  }, []);

  const changeVolume = useCallback((v) => {
    const val = Math.min(1, Math.max(0, v));
    setVolumeState(val);
    if (audioRef.current) audioRef.current.volume = val;
  }, []);

  const value = {
    currentSurah, currentAyahIndex, isPlaying, progress, duration, volume,
    repeatAyah, repeatSurah, autoPlayNext, reciter, error,
    playFromSurah, togglePlay, nextAyah, prevAyah, seek, changeVolume,
    setRepeatAyah, setRepeatSurah, setAutoPlayNext, setReciter,
  };

  return <PlayerCtx.Provider value={value}>{children}</PlayerCtx.Provider>;
}
