import { CheckCircle2, Copy } from 'lucide-react';
import QRCodeSVG from './QRCodeSVG';

export default function SubmissionSuccessModal({ ticket, onClose, onTrackNow, t, onNotify }) {
  if (!ticket) return null;
  const tickets = Array.isArray(ticket) ? ticket : [ticket];
  const isBatch = tickets.length > 1;

  const copyId = (id) => {
    try {
      if (navigator.clipboard) navigator.clipboard.writeText(id);
    } catch {
      // ignore
    }
    onNotify(`Copied Ticket ID ${id}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-2xl border border-emerald-200 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <h3 className="text-xl font-extrabold text-slate-900">{t.successTitle}</h3>
        <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">{t.successSubtitle}</p>

        {isBatch ? (
          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left">
            <p className="mb-3 text-xs leading-relaxed text-slate-600">
              Created {tickets.length} separate reports. Each problem has its own tracking ID; save or copy the IDs below.
            </p>
            <div className="max-h-56 space-y-2 overflow-y-auto">
              {tickets.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-800">{item.title}</p>
                    <p className="mt-1 font-mono text-[11px] text-emerald-700">{item.id}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyId(item.id)}
                    className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
                    title="Copy Ticket ID"
                    aria-label={`Copy ticket ID ${item.id}`}
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col items-center">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-lg bg-slate-900 text-white font-mono text-sm font-bold">
                {ticket.id}
              </span>
              <button
                type="button"
                onClick={() => copyId(ticket.id)}
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
                title="Copy Ticket ID"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>

            <QRCodeSVG value={`CIVIC:${ticket.id}|${ticket.department}`} size={116} />

            <div className="w-full mt-3 pt-3 border-t border-slate-200 text-left text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Department:</span>
                <span className="font-semibold text-slate-900">{ticket.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Priority:</span>
                <span className="font-semibold text-emerald-700">{ticket.priority}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Location:</span>
                <span className="font-semibold text-slate-900 truncate max-w-[180px]">{ticket.location}</span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onTrackNow}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer transition"
          >
            {t.trackNowBtn}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer transition"
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}