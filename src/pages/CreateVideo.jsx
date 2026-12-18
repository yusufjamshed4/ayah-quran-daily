    import { useEffect, useMemo, useState } from 'react';
import { fetchSurah, fetchSurahList, audioUrl } from '../lib/quran';
import { Button, Spinner } from '../components/ui';

function pickMime() {
  const candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  for (const c of candidates) {
    if (window.MediaRecorder?.isTypeSupported?.(c)) return c;
  }
  return '';
}

export default function CreateVideo() {
  const [list, setList] = useState([]);
  const [surahNum, setSurahNum] = useState(1);
  const [surah, setSurah] = useState(null);
  const [start, setStart] = useState(1);
  const [end, setEnd] = useState(1);
  const [orientation, setOrientation] = useState('landscape');
  const [bg, setBg] = useState('charcoal');
  const [showAr, setShowAr] = useState(true);
  const [showEn, setShowEn] = useState(true);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const mime = useMemo(() => pickMime(), []);

  useEffect(() => {
    fetchSurahList().then(setList).catch(() => {});
  }, []);

  useEffect(() => {
    setSurah(null);
    fetchSurah(surahNum)
      .then(s => {
        setSurah(s);
        setStart(1);
        setEnd(s.numberOfAyahs);
      })
      .catch(e => setError(e.message));
  }, [surahNum]);

  async function exportVideo() {
    setError('');
    setStatus('Preparing…');
    setBusy(true);
    try {
      if (!surah) throw new Error('Load a Surah first.');
      if (!window.MediaRecorder || !mime) {
        throw new Error('This browser does not support video recording. Try Chrome or Edge on desktop.');
      }

      const a = Math.max(1, Math.min(start, end));
      const b = Math.min(surah.numberOfAyahs, Math.max(start, end));
      const ayahs = surah.ayahs.slice(a - 1, b);

      const W = orientation === 'landscape' ? 1920 : 1080;
      const H = orientation === 'landscape' ? 1080 : 1920;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      const dark = bg === 'charcoal';
      const bgColor = dark ? '#171717' : '#F7F7F5';
      const fg = dark ? '#FFFFFF' : '#171717';
      const muted = dark ? 'rgba(255,255,255,0.6)' : 'rgba(23,23,23,0.6)';

      const font = (px, weight = '400', family = 'Inter') =>
        `${weight} ${px}px ${family}, sans-serif`;

      function wrap(text, maxWidth, fontStr) {
        ctx.font = fontStr;
        const words = text.split(' ');
        const lines = [];
        let line = '';
        for (const w of words) {
          const test = line ? line + ' ' + w : w;
          if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = w;
          } else {
            line = test;
          }
        }
        if (line) lines.push(line);
        return lines;
      }

      function drawAyah(ayah) {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = muted;
        ctx.font = font(28, '600');
        ctx.textAlign = 'left';
        ctx.fillText('AYAH', 80, 100);

        ctx.textAlign = 'right';
        ctx.font = font(22);
        ctx.fillText('Quran Daily', W - 80, 100);

        ctx.textAlign = 'center';
        ctx.fillStyle = muted;
        ctx.font = font(30);
        ctx.fillText(`${surah.englishName} · ${surah.number}:${ayah.numberInSurah}`, W / 2, H * 0.16);

        let y = H * 0.3;

        if (showAr) {
          ctx.save();
          ctx.fillStyle = fg;
          ctx.direction = 'rtl';
          ctx.textAlign = 'center';
          const arFont = font(orientation === 'landscape' ? 72 : 64, '400', '"Amiri Quran"');
          ctx.font = arFont;
          const lines = wrap(ayah.text, W - 200, arFont);
          for (const ln of lines) {
            ctx.fillText(ln, W / 2, y);
            y += orientation === 'landscape' ? 110 : 100;
          }
          ctx.restore();
          y += 40;
        }

        if (showEn) {
          ctx.fillStyle = dark ? 'rgba(255,255,255,0.82)' : '#3A3A3A';
          ctx.textAlign = 'center';
          const enFont = font(orientation === 'landscape' ? 40 : 36);
          ctx.font = enFont;
          const lines = wrap(ayah.translation, W - 260, enFont);
          for (const ln of lines) {
            ctx.fillText(ln, W / 2, y);
            y += 56;
          }
        }

        ctx.fillStyle = muted;
        ctx.font = font(22);
        ctx.textAlign = 'center';
        ctx.fillText('Created by Yusuf Jamshed', W / 2, H - 70);
      }

      await document.fonts?.ready;
      drawAyah(ayahs[0]);

      const stream = canvas.captureStream(30);

      let audioEl = null;
      let audioCtx = null;
      let audioTrackAdded = false;

      try {
        audioEl = new Audio();
        audioEl.crossOrigin = 'anonymous';
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const src = audioCtx.createMediaElementSource(audioEl);
        const dest = audioCtx.createMediaStreamDestination();
        src.connect(dest);
        src.connect(audioCtx.destination);
        dest.stream.getAudioTracks().forEach(t => {
          stream.addTrack(t);
          audioTrackAdded = true;
        });
      } catch {
        audioTrackAdded = false;
      }

      const recorder = new MediaRecorder(stream, { mimeType: mime });
      const chunks = [];
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      const stopped = new Promise(res => { recorder.onstop = res; });
      recorder.start(1000);

      const perAyahMs = 6000;

      for (let i = 0; i < ayahs.length; i++) {
        const ayah = ayahs[i];
        drawAyah(ayah);
        setStatus(`Recording Ayah ${ayah.numberInSurah} (${i + 1}/${ayahs.length})…`);

        if (audioTrackAdded && audioEl) {
          audioEl.src = audioUrl(surah.number, ayah.numberInSurah, 'ar.abdurrahmaansudais');
          await new Promise(res => {
            let done = false;
            const finish = () => {
              if (!done) {
                done = true;
                clearTimeout(to);
                res();
              }
            };
            const to = setTimeout(finish, perAyahMs + 5000);
            audioEl.onended = finish;
            audioEl.onerror = finish;
            audioEl.play().catch(finish);
          });
        } else {
          await new Promise(r => setTimeout(r, perAyahMs));
        }
      }

      recorder.stop();
      await stopped;
      try { audioCtx?.close(); } catch {}

      const blob = new Blob(chunks, { type: mime });
      const ext = mime.includes('mp4') ? 'mp4' : 'webm';
      const url = URL.createObjectURL(blob);
      const aEl = document.createElement('a');
      aEl.href = url;
      aEl.download = `ayah-${surahNum}-${a}-${b}.${ext}`;
      aEl.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);

      let message = `Export complete: ${ext.toUpperCase()} file downloaded.`;
      if (!audioTrackAdded) message += ' Audio could not be captured; video is silent.';
      if (!mime.includes('mp4')) message += ' MP4 is not supported by this browser; WebM was exported.';
      setStatus(message);
    } catch (e) {
      setError(e.message || 'Export failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-x py-10 max-w-2xl">
      <h1 className="text-3xl font-semibold">Create Quran Video</h1>
      <p className="mt-2 text-sm text-muted">
        Browser export works in real time. MP4 is exported only where supported; otherwise WebM is created.
      </p>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <div className="card p-6 mt-6 space-y-4">
        <div>
          <label className="text-sm font-medium">Surah</label>
          <select
            value={surahNum}
            onChange={e => setSurahNum(Number(e.target.value))}
            className="mt-2 w-full px-3 py-2.5 rounded-xl border border-border bg-surface"
          >
            {list.map(s => (
              <option key={s.number} value={s.number}>
                {s.number}. {s.englishName}
              </option>
            ))}
          </select>
        </div>

        {!surah && !error && <Spinner label="Loading Surah…" />}

        {surah && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Start Ayah</label>
                <input
                  type="number"
                  min="1"
                  max={surah.numberOfAyahs}
                  value={start}
                  onChange={e => setStart(Number(e.target.value))}
                  className="mt-2 w-full px-3 py-2.5 rounded-xl border border-border bg-surface"
                />
              </div>
              <div>
                <label className="text-sm font-medium">End Ayah</label>
                <input
                  type="number"
                  min="1"
                  max={surah.numberOfAyahs}
                  value={end}
                  onChange={e => setEnd(Number(e.target.value))}
                  className="mt-2 w-full px-3 py-2.5 rounded-xl border border-border bg-surface"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Format</label>
                <select
                  value={orientation}
                  onChange={e => setOrientation(e.target.value)}
                  className="mt-2 w-full px-3 py-2.5 rounded-xl border border-border bg-surface"
                >
                  <option value="landscape">Landscape 1920×1080</option>
                  <option value="portrait">Portrait 1080×1920</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Background</label>
                <select
                  value={bg}
                  onChange={e => setBg(e.target.value)}
                  className="mt-2 w-full px-3 py-2.5 rounded-xl border border-border bg-surface"
                >
                  <option value="charcoal">Charcoal</option>
                  <option value="offwhite">Off-white</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={showAr} onChange={e => setShowAr(e.target.checked)} />
                Show Arabic
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={showEn} onChange={e => setShowEn(e.target.checked)} />
                Show translation
              </label>
            </div>

            <p className="text-xs text-muted">
              {mime.includes('mp4')
                ? 'MP4 export is supported in this browser.'
                : 'MP4 is not supported here. WebM will be exported.'}
              {' '}Audio capture depends on browser CORS support.
            </p>

            <Button onClick={exportVideo} disabled={busy} className="w-full py-3">
              {busy ? 'Recording…' : 'Export Video'}
            </Button>

            {status && <p className="text-sm text-darkgrey">{status}</p>}
          </>
        )}
      </div>
    </div>
  );
      
