import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  Clock,
  Copy,
  Image as ImageIcon,
  MapPin,
  Printer,
  Search,
  Share2,
  ShieldCheck,
  Star
} from 'lucide-react';
import QRCodeSVG from './QRCodeSVG';

const STEPS = ['Submitted', 'Assigned', 'In Progress', 'Resolved'];

export default function LiveTracker({ t, tickets, activeTicketId, setActiveTicketId, onNotify, onRateTicket }) {
  const [inputCode, setInputCode] = useState(activeTicketId || '');
  const [inputError, setInputError] = useState('');

  const selectedTicket = useMemo(
    () => tickets.find((ticket) => ticket.id.toLowerCase() === activeTicketId.trim().toLowerCase()) || null,
    [tickets, activeTicketId]
  );
  const statusStep = selectedTicket
    ? Math.max(0, Math.min(STEPS.length, Number(selectedTicket.statusStep) || 0))
    : 0;
  const progressWidth = statusStep > 1
    ? `${((statusStep - 1) / (STEPS.length - 1)) * 75}%`
    : '0%';

  const handleTrack = (event) => {
    event.preventDefault();
    const code = inputCode.trim();
    if (!code) {
      setInputError('Enter your ticket ID to continue.');
      return;
    }

    const match = tickets.find((ticket) => ticket.id.toLowerCase() === code.toLowerCase());
    setInputError('');
    setActiveTicketId(match?.id || code);
  };

  const handlePrint = () => {
    if (!selectedTicket) return;
    window.print();
  };

  const handleCopyId = async () => {
    if (!selectedTicket) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable.');
      await navigator.clipboard.writeText(selectedTicket.id);
      onNotify(`Copied ticket ID ${selectedTicket.id}`);
    } catch {
      onNotify('Could not access the clipboard. You can copy the ticket ID manually.');
    }
  };

  return (
    <section id="tracker" className="border-y border-slate-200 bg-slate-100/80 px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 flex flex-col gap-3 text-center sm:mb-8">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure ticket verification
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{t.trackerTitle}</h2>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">{t.trackerSubtitle}</p>
        </div>

        <form onSubmit={handleTrack} role="search" className="tracker-no-print mx-auto mb-4 max-w-2xl rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3">
              <Search className="h-5 w-5 shrink-0 text-slate-400" />
              <span className="sr-only">Ticket ID</span>
              <input
                type="search"
                value={inputCode}
                onChange={(event) => {
                  setInputCode(event.target.value);
                  setInputError('');
                }}
                placeholder={t.trackerPlaceholder}
                aria-invalid={Boolean(inputError)}
                aria-describedby={inputError ? 'tracker-search-error' : undefined}
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </label>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            >
              <Search className="h-4 w-4" />
              {t.trackBtn}
            </button>
          </div>
          {inputError && <p id="tracker-search-error" role="alert" className="px-3 pb-1 pt-2 text-xs font-medium text-rose-700">{inputError}</p>}
        </form>

        {tickets.length > 0 && (
          <div className="tracker-no-print mx-auto mb-6 max-w-2xl">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Recent ticket IDs</p>
              <span className="text-[11px] text-slate-400">Select one to view details</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {tickets.slice(0, 5).map((ticket) => {
                const active = activeTicketId.toLowerCase() === ticket.id.toLowerCase();
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => {
                      setInputCode(ticket.id);
                      setInputError('');
                      setActiveTicketId(ticket.id);
                    }}
                    aria-pressed={active}
                    className={`shrink-0 rounded-lg border px-3 py-2 font-mono text-xs font-semibold transition ${
                      active
                        ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-400 hover:text-emerald-800'
                    }`}
                  >
                    {ticket.id}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {selectedTicket ? (
          <article className="tracker-print-card overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-5 bg-slate-950 px-5 py-6 text-white sm:flex-row sm:items-start sm:justify-between sm:px-7">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-200">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verified request
                  </span>
                  {selectedTicket.priority && (
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                      selectedTicket.priority === 'Emergency'
                        ? 'bg-rose-500/20 text-rose-200'
                        : selectedTicket.priority === 'Urgent'
                          ? 'bg-amber-400/20 text-amber-200'
                          : 'bg-white/10 text-slate-200'
                    }`}>
                      {selectedTicket.priority} priority
                    </span>
                  )}
                </div>
                <h3 className="mt-3 break-words text-xl font-extrabold sm:text-2xl">{selectedTicket.title}</h3>
                <p className="mt-1 text-sm text-slate-300">Ticket reference</p>
                <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5">
                  <span className="font-mono text-sm font-bold tracking-wide text-white">{selectedTicket.id}</span>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    title="Copy ticket ID"
                    aria-label={`Copy ticket ID ${selectedTicket.id}`}
                    className="rounded-md p-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 sm:justify-end">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="tracker-no-print inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
                >
                  <Printer className="h-3.5 w-3.5" /> Print receipt
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `CivicPulse Ticket ${selectedTicket.id} (${selectedTicket.title}) — Status: ${selectedTicket.statusLabel}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="tracker-no-print inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                >
                  <Share2 className="h-3.5 w-3.5" /> Share
                </a>
              </div>
            </div>

            <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_220px]">
              <div className="min-w-0">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      <Building2 className="h-3.5 w-3.5 text-emerald-700" /> Department
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900">{selectedTicket.department}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700" /> Location
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900">{selectedTicket.location}</p>
                    {selectedTicket.gps && <p className="mt-1 break-all font-mono text-[10px] text-slate-500">{selectedTicket.gps}</p>}
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:col-span-2">
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-emerald-700" /> Submitted
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900">{selectedTicket.submittedAt}</p>
                  </div>
                </div>

                <div className="mt-7">
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Request progress</h4>
                      <p className="mt-0.5 text-xs text-slate-500">Latest status: {selectedTicket.statusLabel}</p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                      Step {statusStep} of {STEPS.length}
                    </span>
                  </div>

                  <div className="relative">
                    <div className="absolute left-[12.5%] right-[12.5%] top-4 h-0.5 bg-slate-200" aria-hidden="true" />
                    <div
                      className="absolute left-[12.5%] top-4 h-0.5 bg-emerald-600 transition-all"
                      style={{ width: progressWidth }}
                      aria-hidden="true"
                    />
                    <ol className="relative grid grid-cols-4 gap-1">
                      {STEPS.map((step, index) => {
                        const stepNumber = index + 1;
                        const complete = stepNumber <= statusStep;
                        return (
                          <li key={step} className="flex min-w-0 flex-col items-center text-center">
                            <span className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold ${
                              complete
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-200 bg-white text-slate-400'
                            }`}>
                              {complete ? <Check className="h-4 w-4" /> : stepNumber}
                            </span>
                            <span className={`mt-2 text-[10px] font-bold sm:text-xs ${complete ? 'text-slate-900' : 'text-slate-400'}`}>
                              {step}
                            </span>
                            <span className="mt-0.5 text-[9px] text-slate-500 sm:text-[10px]">
                              {complete ? 'Complete' : 'Waiting'}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>

                {selectedTicket.details && (
                  <div className="mt-6 rounded-xl border border-slate-200 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">Citizen description</h4>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{selectedTicket.details}</p>
                  </div>
                )}

                {selectedTicket.photoUrl && (
                  <div className="mt-5">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <ImageIcon className="h-4 w-4 text-emerald-700" />
                      Attached photo evidence
                    </div>
                    <img
                      src={selectedTicket.photoUrl}
                      alt="Citizen evidence for this ticket"
                      className="max-h-56 rounded-xl border border-slate-200 object-contain"
                    />
                  </div>
                )}

                {selectedTicket.officerNote && (
                  <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50 p-4">
                    <h4 className="text-xs font-bold text-sky-950">Department update</h4>
                    <p className="mt-1 text-sm leading-relaxed text-sky-900">{selectedTicket.officerNote}</p>
                  </div>
                )}

                {statusStep === STEPS.length && onRateTicket && (
                  <div className="tracker-no-print mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">How was this request handled?</h4>
                      <p className="mt-0.5 text-xs text-slate-600">Rate the completed service from 1 to 5.</p>
                    </div>
                    <div className="flex items-center gap-1" role="group" aria-label="Rate completed service">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => onRateTicket(selectedTicket.id, rating)}
                          aria-label={`Rate ${rating} out of 5`}
                          aria-pressed={selectedTicket.rating === rating}
                          className={`rounded-md p-1 transition focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                            selectedTicket.rating >= rating ? 'text-amber-500' : 'text-slate-300 hover:text-amber-400'
                          }`}
                        >
                          <Star className="h-5 w-5" fill={selectedTicket.rating >= rating ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <aside className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
                <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">QR verification</h4>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">Scan the code to verify this ticket reference and status.</p>
                <div className="mx-auto mt-3 flex w-fit rounded-xl border border-slate-200 bg-white p-2">
                  <QRCodeSVG value={`CIVIC:${selectedTicket.id}|${selectedTicket.statusLabel}`} size={132} />
                </div>
                <p className="mt-2 break-all font-mono text-[10px] text-slate-500">{selectedTicket.id}</p>
              </aside>
            </div>
          </article>
        ) : (
          <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900">Ticket not found</h3>
            <p className="mt-1 text-sm text-slate-600">
              No request matched <span className="font-mono font-semibold text-slate-800">{activeTicketId || 'that ID'}</span>.
              Check the reference and try again.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
