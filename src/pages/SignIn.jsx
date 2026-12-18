import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, SUPABASE_SETUP_MESSAGE } from '../lib/supabase';
import { Button } from '../components/ui';

export default function SignIn() {
  const { signIn, signInWithGoogle } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) setError(error.message);
    else nav(loc.state?.from || '/profile', { replace: true });
  };

  return (
    <div className="container-x py-16 max-w-md">
      <h1 className="text-3xl font-semibold">Sign In</h1>
      <p className="text-muted mt-2 text-sm">Welcome back to AYAH.</p>

      {!isSupabaseConfigured && (
        <p className="mt-4 text-sm bg-amber-50 border border-amber-200 p-3 rounded-xl">
          {SUPABASE_SETUP_MESSAGE}
        </p>
      )}

      <form onSubmit={submit} className="mt-8 space-y-4">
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
            placeholder="Password"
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
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-darkgrey">
            <input type="checkbox" /> Remember me
          </label>
          <Link to="/forgot-password" className="text-muted hover:text-charcoal">
            Forgot password?
          </Link>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={loading || !isSupabaseConfigured} className="w-full py-3">
          {loading ? 'Signing in…' : 'Sign In'}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        variant="secondary"
        className="w-full py-3"
        onClick={() => signInWithGoogle()}
        disabled={!isSupabaseConfigured}
      >
        Continue with Google
      </Button>

      <p className="mt-6 text-sm text-muted text-center">
        Don’t have an account?{' '}
        <Link to="/signup" className="text-charcoal underline">Create Account</Link>
      </p>
    </div>
  );
}
