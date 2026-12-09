import { useEffect, useState } from 'react';
import { CalendarDays, Ticket, XCircle } from 'lucide-react';
import { api } from '../api';

function normalizeTokens(tokens) {
  if (!Array.isArray(tokens)) return [];
  return tokens
    .filter((token) => token && typeof token === 'object')
    .map((token) => ({
      ...token,
      id: token.id ?? token.tokenId ?? token.token_id,
      name: token.name || token.citizen_name || token.full_name || '',
      phone: token.phone || token.citizen_phone || '',
      department: token.department || token.office || token.office_name || '',
      appointmentDate: token.appointmentDate || token.visit_date || token.appointment_date || token.date || '',
      tokenNumber: token.tokenNumber || token.token_number || token.number
    }));
}

export default function AppointmentTokenSection({ onNotify }) {
  const [tokens, setTokens] = useState([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.getTokens()
      .then((result) => {
        if (active) setTokens(normalizeTokens(result));
      })
      .catch((requestError) => {
        if (active) {
          setTokens([]);
          setError(`Could not load office tokens: ${requestError.message}`);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleBookToken = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    const booking = {
      name: name.trim(),
      phone: phone.trim(),
      department: department.trim(),
      appointmentDate
    };

    try {
      const result = await api.bookToken(booking);
      const createdToken = normalizeTokens([result])[0];
      if (createdToken) {
        setTokens((current) => [createdToken, ...current]);
      } else {
        const latestTokens = await api.getTokens();
        setTokens(normalizeTokens(latestTokens));
      }
      setName('');
      setPhone('');
      setDepartment('');
      setAppointmentDate('');
      onNotify?.('Office appointment token booked successfully.');
    } catch (requestError) {
      setError(`Could not book an office token: ${requestError.message}`);
      onNotify?.(`Could not book an office token: ${requestError.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelToken = async (tokenId) => {
    setError('');
    try {
      await api.cancelToken(tokenId);
      setTokens((current) => current.filter((token) => token.id !== tokenId));
      onNotify?.('Office token cancelled.');
    } catch (requestError) {
      setError(`Could not cancel this office token: ${requestError.message}`);
      onNotify?.(`Could not cancel this office token: ${requestError.message}`);
    }
  };

  return (
    <section id="office-tokens" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-6 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          <Ticket className="h-3.5 w-3.5" /> OFFICE APPOINTMENTS
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">Book an Office Token</h2>
        <p className="mt-1 text-sm text-slate-600">Reserve a visit and manage your upcoming office appointments.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <form onSubmit={handleBookToken} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="block text-xs font-semibold text-slate-700">
            Full name
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Phone number
            <input
              required
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Office / department
            <input
              required
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              placeholder="e.g. Water & Sanitation"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Appointment date
            <input
              required
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={appointmentDate}
              onChange={(event) => setAppointmentDate(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            <CalendarDays className="h-4 w-4" />
            {saving ? 'Booking...' : 'Book Appointment'}
          </button>
        </form>

        <div className="space-y-3">
          <h3 className="font-bold text-slate-900">Your office tokens</h3>
          {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          {loading ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Loading office tokens...</p>
          ) : tokens.length ? (
            tokens.map((token, index) => (
              <article key={token.id ?? `${token.appointmentDate}-${index}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div>
                  <p className="font-semibold text-slate-900">
                    {token.department || 'Office appointment'}
                    {token.tokenNumber ? <span className="ml-2 font-mono text-emerald-700">#{token.tokenNumber}</span> : null}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{token.name} · {token.appointmentDate}</p>
                </div>
                {token.id != null && (
                  <button
                    type="button"
                    onClick={() => handleCancelToken(token.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Cancel
                  </button>
                )}
              </article>
            ))
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              No office tokens booked yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
