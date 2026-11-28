import { useState, useMemo } from 'react';
import { Building2, MapPin, Clock, Check, Printer, Share2, Image as ImageIcon } from 'lucide-react';
import QRCodeSVG from './QRCodeSVG';

export default function LiveTracker({ t, tickets, activeTicketId, setActiveTicketId, onNotify }) {
  const [inputCode, setInputCode] = useState(activeTicketId);

  const selectedTicket = useMemo(() => {
    return tickets.find((tk) => tk.id.toLowerCase() === activeTicketId.trim().toLowerCase()) || null;
  }, [tickets, activeTicketId]);

  const handleTrack = (e) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    setActiveTicketId(inputCode.trim());
  };

  const handlePrint = () => {
    window.print();
    onNotify(`Print / PDF dialog opened for ${selectedTicket?.id}`);
  };

  const steps = ['Submitted', 'Assigned', 'In Progress', 'Resolved'];

  return (
    <section id="tracker" className="py-14 px-4 sm:px-6 bg-slate-100/80 border-y border-slate-200">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.trackerTitle}</h2>
          <p className="text-slate-600 mt-1 text-sm sm:text-base">{t.trackerSubtitle}</p>
        </div>

        <form onSubmit={handleTrack} className="max-w-xl mx-auto flex flex-col sm:flex-row gap-2.5 mb-6">
          <input
            type="text"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            placeholder={t.trackerPlaceholder}
            className="flex-1 px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition cursor-pointer"
          >
            {t.trackBtn}
          </button>
        </form>

        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {tickets.slice(0, 5).map((tk) => (
            <button
              key={tk.id}
              type="button"
              onClick={() => {
                setInputCode(tk.id);
                setActiveTicketId(tk.id);
              }}
              className={`px-3 py-1 rounded-full text-xs font-mono font-medium border transition cursor-pointer ${
                activeTicketId.toLowerCase() === tk.id.toLowerCase()
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-600 border-slate-300 hover:border-emerald-400'
              }`}
            >
              {tk.id}
            </button>
          ))}
        </div>

        {selectedTicket ? (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-slate-100">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-md bg-slate-900 text-white font-mono text-xs font-bold">
                    {selectedTicket.id}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                    {selectedTicket.statusLabel}
                  </span>
                  {selectedTicket.priority && (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      selectedTicket.priority === 'Emergency'
                        ? 'bg-rose-100 text-rose-700'
                        : selectedTicket.priority === 'Urgent'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {selectedTicket.priority}
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-3">{selectedTicket.title}</h3>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5" /> {selectedTicket.department}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {selectedTicket.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {selectedTicket.submittedAt}
                  </span>
                </div>
                {selectedTicket.gps && (
                  <div className="text-[11px] font-mono text-slate-400 mt-1">
                    GPS: {selectedTicket.gps}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 mt-4">
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer transition"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / Save PDF</span>
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `CivicPulse Ticket ${selectedTicket.id} (${selectedTicket.title}) — Status: ${selectedTicket.statusLabel}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold border border-emerald-200 transition"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share on WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="flex flex-col items-center bg-slate-50 p-3 rounded-xl border border-slate-200 shrink-0">
                <QRCodeSVG value={`CIVIC:${selectedTicket.id}|${selectedTicket.statusLabel}`} size={108} />
                <span className="text-[10px] font-mono text-slate-500 mt-1.5">Scan to Verify</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6">
              {steps.map((stepName, index) => {
                const stepNum = index + 1;
                const isDone = stepNum <= selectedTicket.statusStep;
                return (
                  <div key={stepName} className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isDone ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400 border border-slate-200'
                      }`}
                    >
                      {isDone ? <Check className="w-4 h-4" /> : stepNum}
                    </div>
                    <div>
                      <div className={`text-xs font-bold ${isDone ? 'text-slate-900' : 'text-slate-400'}`}>
                        {stepName}
                      </div>
                      <div className="text-[11px] text-slate-500">{isDone ? 'Completed' : 'Pending'}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedTicket.photoUrl && (
              <div className="mb-4">
                <div className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Attached Citizen Photo Evidence:</span>
                </div>
                <img
                  src={selectedTicket.photoUrl}
                  alt="Attached civic issue"
                  className="max-h-44 rounded-xl border border-slate-200 object-cover"
                />
              </div>
            )}

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-sm text-slate-700">
              <span className="font-semibold text-slate-900">Department Update: </span>
              {selectedTicket.officerNote}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-500 text-sm">
            No ticket found for <span className="font-mono font-semibold">{activeTicketId}</span>. Please try one of the sample IDs above.
          </div>
        )}
      </div>
    </section>
  );
}