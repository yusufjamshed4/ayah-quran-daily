import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui';

export default function ResetPassword() {
  const { updatePassword } = useAuth();
  const nav = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    const { error } = await updatePassword(password);
    if (error) setError(error.message);
    else {
      setMsg('Password updated. Redirecting to sign in…');
      setTimeout(() => nav('/signin'), 1500);
    }
  };

  return (
    <div className="container-x py-16 max-w-md">
      <h1 className="text-3xl font-semibold">Set New Password</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <input
          type="password"
          required
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="New password (min 8 characters)"
          className="w-full px-4 py-3 rounded-xl border border-border bg-surface outline-none focus:border-charcoal"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        {msg && <p className="text-sm text-green-700">{msg}</p>}
        <Button type="submit" className="w-full py-3">Update Password</Button>
      </form>
    </div>
  );
}
