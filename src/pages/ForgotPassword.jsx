import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, SUPABASE_SETUP_MESSAGE } from '../lib/supabase';
import { Button } from '../components/ui';

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    const { error } = await resetPassword(email);
    if (error) setError(error.message);
    else setMsg('If an account exists for that email, a reset link has been sent.');
  };

  return (
    <div className="container-x py-16 max-w-md">
      <h1 className="text-3xl font-semibold">Reset Password</h1>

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
        {error && <p className="text-sm text-red-600">{error}</p>}
        {msg && <p className="text-sm text-green-700">{msg}</p>}
        <Button type="submit" disabled={!isSupabaseConfigured} className="w-full py-3">
          Send reset link
        </Button>
      </form>
    </div>
  );
}
