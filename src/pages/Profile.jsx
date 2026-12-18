import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { Button } from '../components/ui';

export default function Profile() {
  const { user, profile, updateProfile, updatePassword, signOut } = useAuth();
  const data = useAppData();
  const [name, setName] = useState(profile?.full_name || '');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const saveName = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    const { error } = await updateProfile({ full_name: name });
    if (error) setErr(error.message);
    else setMsg('Profile updated.');
  };

  const changePw = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    if (pw.length < 8) return setErr('Password must be at least 8 characters.');
    const { error } = await updatePassword(pw);
    if (error) setErr(error.message);
    else {
      setMsg('Password changed.');
      setPw('');
    }
  };

  return (
    <div className="container-x py-10 max-w-3xl">
      <h1 className="text-3xl font-semibold">Profile</h1>

      <div className="card p-6 mt-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-warm grid place-items-center text-2xl font-semibold">
          {(profile?.full_name || user?.email || 'U')[0].toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="font-semibold truncate">{profile?.full_name || 'AYAH User'}</p>
          <p className="text-sm text-muted truncate">{user?.email}</p>
          <p className="text-xs text-muted">
            Joined {new Date(user?.created_at || Date.now()).toLocaleDateString()}
          </p>
        </div>
        <Button variant="secondary" className="ml-auto" onClick={signOut}>
          Sign out
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mt-6">
        <div className="card p-5">
          <p className="text-xs text-muted">BOOKMARKS</p>
          <p className="text-2xl font-semibold">{data.bookmarks.length}</p>
          <Link to="/bookmarks" className="text-xs underline">View</Link>
        </div>
        <div className="card p-5">
          <p className="text-xs text-muted">LAST READ</p>
          <p className="font-medium">
            {data.progress
              ? `Surah ${data.progress.surah_number}, Ayah ${data.progress.ayah_number}`
              : '—'}
          </p>
          {data.progress && (
            <Link to={`/quran/${data.progress.surah_number}`} className="text-xs underline">
              Resume
            </Link>
          )}
        </div>
        <div className="card p-5">
          <p className="text-xs text-muted">HISTORY ENTRIES</p>
          <p className="text-2xl font-semibold">{data.history.length}</p>
        </div>
      </div>

      <div className="card p-6 mt-6">
        <h2 className="font-semibold">Edit profile</h2>
        <form onSubmit={saveName} className="mt-4 flex gap-2">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Full name"
            className="flex-1 px-4 py-2.5 rounded-xl border border-border outline-none focus:border-charcoal"
          />
          <Button type="submit">Save</Button>
        </form>
      </div>

      <div className="card p-6 mt-4">
        <h2 className="font-semibold">Change password</h2>
        <form onSubmit={changePw} className="mt-4 flex gap-2">
          <input
            type="password"
            value={pw}
            onChange={e => setPw(e.target.value)}
            placeholder="New password (min 8)"
            className="flex-1 px-4 py-2.5 rounded-xl border border-border outline-none focus:border-charcoal"
          />
          <Button type="submit" variant="secondary">Update</Button>
        </form>
      </div>

      {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
      {msg && <p className="mt-3 text-sm text-green-700">{msg}</p>}

      <div className="card p-6 mt-4">
        <h2 className="font-semibold">Recent history</h2>
        {data.history.length ? (
          <ul className="mt-3 space-y-2 text-sm">
            {data.history.slice(0, 10).map((h, i) => (
              <li key={i}>
                <Link to={`/quran/${h.surah_number}`} className="hover:underline">
                  Surah {h.surah_number}, Ayah {h.ayah_number}
                </Link>
                <span className="text-muted">
                  {' '}· {new Date(h.accessed_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted mt-2">No history yet.</p>
        )}
      </div>
    </div>
  );
}
