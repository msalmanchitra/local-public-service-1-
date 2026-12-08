import { useState } from 'react';
import { ArrowLeft, LockKeyhole } from 'lucide-react';

const DEMO_ADMIN_PIN = '2026';

export default function AdminLogin({ onAuthenticated, onBack }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (pin !== DEMO_ADMIN_PIN) {
      setError('Incorrect PIN. Try the demo PIN shown below.');
      return;
    }
    const result = onAuthenticated(pin);
    if (result !== true) setError(result || 'Admin sign-in failed.');
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-emerald-300">
          <LockKeyhole className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-center text-2xl font-extrabold text-slate-900">Admin sign in</h1>
        <p className="mt-1 text-center text-sm text-slate-500">Enter the demo PIN to review worker applications.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-xs font-semibold text-slate-700">
            Admin PIN
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              required
              value={pin}
              onChange={(event) => setPin(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-3 text-center font-mono text-lg tracking-[0.5em] text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="••••"
            />
          </label>
          {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
          <p className="rounded-lg bg-amber-50 p-2.5 text-center text-xs text-amber-900">Demo PIN: <strong>2026</strong></p>
          <button type="submit" className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white hover:bg-slate-800">
            Sign in
          </button>
        </form>
        <button type="button" onClick={onBack} className="mt-4 inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to CivicPulse
        </button>
        <p className="mt-4 text-center text-[10px] leading-relaxed text-slate-400">
          Demo-only client-side PIN. Use server-side authentication before production.
        </p>
      </div>
    </main>
  );
}
