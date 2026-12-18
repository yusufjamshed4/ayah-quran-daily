import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, SUPABASE_SETUP_MESSAGE } from '../lib/supabase';
import { Button } from '../components/ui';

export default function SignUp() {
  const { signUp } = useAuth();
  const nav = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (password !== confirm) return setError('Passwords do not match.');
    if (!agree) return setError('Please accept the Terms and Privacy Policy.');

    setLoading(true);
    const { error } = await signUp(email, password, fullName);
    setLoading(false);

    if (error) setError(error.message);
    else {
      setMessage('Account created. Check your email if confirmation is enabled, then sign in.');
      setTimeout(() => nav('/signin'), 2500);
    }
  };

  return (
    <div className="container-x py-16 max-w-md">
      <h1 className="text-3xl font-semibold">Create Account</h1>
      <p className="text-muted mt-2 text-sm">
        Save bookmarks, progress, and settings across devices.
      </p>

      {!isSupabaseConfigured && (
        <p className="mt-4 text-sm bg-amber-50 border border-amber-200 p-3 rounded-xl">
          {SUPABASE_SETUP_MESSAGE}
        </p>
      )}

      <form onSubmit={submit} className="mt-8 space-y-4">
        <input
          required
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          placeholder="Full name"
          className="w-full px-4 py-3 rounded-xl border border-border bg-surface outline-none focus:border-charcoal"
        />
        <input
          type="email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Email address"
          className="w-full px-4 py-3 rounded-xl border border-border bg-surface outline-none focus:border-charcoal"
        />
        <div className="relative">
          <input
            type={show ? 'text' : 'password'}
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password (min. 8 characters)"
            className="w-full px-4 py-3 pr-16 rounded-xl border border-border bg-surface outline-none focus:border-charcoal"
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted"
          >
            {show ? 'Hide' : 'Show'}
          </button>
        </div>
        <input
          type={show ? 'text' : 'password'}
          required
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          placeholder="Confirm password"
          className="w-full px-4 py-3 rounded-xl border border-border bg-surface outline-none focus:border-charcoal"
        />
        <label className="flex items-start gap-2 text-xs text-muted">
          <input
            type="checkbox"
            checked={agree}
            onChange={e => setAgree(e.target.checked)}
            className="mt-0.5"
          />
          I agree to the Terms of Use and Privacy Policy.
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-700">{message}</p>}

        <Button type="submit" disabled={loading || !isSupabaseConfigured} className="w-full py-3">
          {loading ? 'Creating account…' : 'Create Account'}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted text-center">
        Already have an account?{' '}
        <Link to="/signin" className="text-charcoal underline">Sign In</Link>
      </p>
    </div>
  );
}
