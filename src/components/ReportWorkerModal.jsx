import { useState } from 'react';
import { Camera, Flag, X } from 'lucide-react';

const REPORT_REASONS = [
  'Poor service',
  'Overcharging',
  'Unprofessional behaviour',
  'Did not complete work',
  'Safety concern',
  'Other'
];

export default function ReportWorkerModal({ worker, isOpen, onClose, onSubmit }) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [contact, setContact] = useState('');
  const [evidence, setEvidence] = useState('');
  const [error, setError] = useState('');

  if (!isOpen || !worker) return null;

  const handleEvidence = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Evidence image must be smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEvidence(reader.result);
        setError('');
      }
    };
    reader.onerror = () => setError('Could not read the evidence image.');
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (details.trim().length < 10) {
      setError('Please describe the incident in at least 10 characters.');
      return;
    }
    const saved = await onSubmit({
      id: `report-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      workerId: worker.id,
      workerName: worker.name,
      workerPhone: worker.phone,
      reason,
      details: details.trim(),
      contact: contact.trim(),
      evidence,
      status: 'pending',
      submittedAt: new Date().toISOString()
    });
    if (!saved) {
      setError('Could not save this report. Try a smaller image or free some browser storage.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-rose-700">
              <Flag className="h-3.5 w-3.5" /> Safety complaint
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">Report {worker.name}</h2>
            <p className="mt-1 text-xs text-slate-500">{worker.skill} · {worker.area}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close worker report" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-xs font-semibold text-slate-700">
            Reason
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-rose-500"
            >
              {REPORT_REASONS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Describe what happened
            <textarea
              required
              rows={5}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              className="mt-1.5 w-full resize-none rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="Mention the date, payment, work outcome and any important details..."
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Your phone (optional)
            <input
              value={contact}
              onChange={(event) => setContact(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="So an admin may contact you"
            />
          </label>

          <div>
            <span className="block text-xs font-semibold text-slate-700">Evidence photo (optional)</span>
            <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-5 text-xs font-semibold text-slate-600 hover:bg-slate-50">
              <Camera className="h-4 w-4" />
              {evidence ? 'Photo attached — choose another' : 'Upload image'}
              <input type="file" accept="image/*" onChange={handleEvidence} className="hidden" />
            </label>
            {evidence && <img src={evidence} alt="Report evidence" className="mt-2 h-28 w-full rounded-xl border border-slate-200 object-cover" />}
          </div>

          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">{error}</p>}

          <div className="flex gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" className="flex-1 rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-800">
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
