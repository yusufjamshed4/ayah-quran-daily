import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { audioUrl, fetchSurah } from '../lib/quran';

const PlayerCtx = createContext(null);
export const usePlayer = () => useContext(PlayerCtx);

const BITRATES = [128, 64, 192];

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const stateRef = useRef({});
  const bitrateRef = useRef(0);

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

  const playIndex = useCallback((index, surah = stateRef.current.currentSurah) => {
    if (!surah?.ayahs?.[index]) return;
    const audio = audioRef.current;
    if (!audio) return;
    const ayah = surah.ayahs[index];
    setError('');
    setCurrentAyahIndex(index);
    audio.src = audioUrl(ayah.number, stateRef.current.reciter, BITRATES[bitrateRef.current]);
    audio.play().then(() => setIsPlaying(true)).catch(() => {
      setError('Playback was blocked or the audio could not load. Tap play again.');
      setIsPlaying(false);
    });
  }, []);

  const playFromSurah = useCallback((surah, index = 0) => {
    setCurrentSurah(surah);
    setCurrentAyahIndex(index);
    bitrateRef.current = 0;
    playIndex(index, surah);
  }, [playIndex]);

  const handleEnded = useCallback(() => {
    const { currentSurah: s, currentAyahIndex: idx, repeatAyah: ra, repeatSurah: rs, autoPlayNext: ap } = stateRef.current;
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
    audio.preload = 'metadata';
    audio.crossOrigin = 'anonymous';
    audio.volume = volume;
    audioRef.current = audio;

    const onTime = () => setProgress(audio.currentTime || 0);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnd = () => handleEnded();
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      if (bitrateRef.current < BITRATES.length - 1) {
        bitrateRef.current += 1;
        const { currentSurah: s, currentAyahIndex: idx, reciter: r } = stateRef.current;
        const ayah = s?.ayahs?.[idx];
        if (ayah) {
          audio.src = audioUrl(ayah.number, r, BITRATES[bitrateRef.current]);
          audio.play().catch(() => setIsPlaying(false));
          return;
        }
      }
      setError('Audio is unavailable for this ayah right now. Please try again.');
      setIsPlaying(false);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnd);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnd);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
  }, [handleEnded]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!stateRef.current.currentSurah) return;
    if (audio.paused) {
      audio.play().then(() => setIsPlaying(true)).catch(() => setError('Tap play again to start audio.'));
    } else {
      audio.pause();
    }
  }, []);

  const nextAyah = useCallback(() => {
    const { currentSurah: s, currentAyahIndex: idx } = stateRef.current;
    if (!s || idx + 1 >= s.ayahs.length) return;
    bitrateRef.current = 0;
    playIndex(idx + 1, s);
  }, [playIndex]);

  const prevAyah = useCallback(() => {
    const { currentSurah: s, currentAyahIndex: idx } = stateRef.current;
    if (!s || idx === 0) return;
    bitrateRef.current = 0;
    playIndex(idx - 1, s);
  }, [playIndex]);

  const seek = useCallback((t) => {
    const audio = audioRef.current;
    if (audio && Number.isFinite(t)) { audio.currentTime = t; setProgress(t); }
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
