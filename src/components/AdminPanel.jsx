import { useState } from 'react';
import { BadgeCheck, LogOut, ShieldCheck, Trash2, UserRound, XCircle } from 'lucide-react';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' }
];

export default function AdminPanel({ workers, onDecision, onDelete, onLogout, onViewPublic }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);
  const [actionError, setActionError] = useState('');
  const pendingCount = workers.filter((worker) => worker.status === 'pending').length;
  const approvedCount = workers.filter((worker) => worker.status === 'approved').length;
  const rejectedCount = workers.filter((worker) => worker.status === 'rejected').length;
  const visibleWorkers = statusFilter === 'all'
    ? workers
    : workers.filter((worker) => worker.status === statusFilter);

  const decide = (workerId, status) => {
    if (!onDecision(workerId, status)) {
      setActionError('Could not save that decision. Please try again.');
      return;
    }
    setActionError('');
  };

  const deleteWorker = (workerId) => {
    if (!onDelete(workerId)) {
      setActionError('Could not delete the worker. Please try again.');
      return;
    }
    setActionError('');
    setConfirmingDeleteId(null);
  };

  const logout = () => {
    if (!onLogout()) setActionError('Could not clear the admin session. Please try again.');
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
              <ShieldCheck className="h-4 w-4" /> Private admin route
            </div>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">Worker approvals</h1>
            <p className="mt-1 text-sm text-slate-500">Review each submitted profile before it appears publicly.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onViewPublic} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              Public site
            </button>
            <button type="button" onClick={logout} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800">
              <LogOut className="h-3.5 w-3.5" /> Log out
            </button>
          </div>
        </header>

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Pending review', value: pendingCount, color: 'text-amber-700' },
            { label: 'Approved', value: approvedCount, color: 'text-emerald-700' },
            { label: 'Rejected', value: rejectedCount, color: 'text-rose-700' }
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
              <p className={`mt-1 text-2xl font-extrabold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Worker applications</h2>
              <p className="mt-0.5 text-xs text-slate-500">All submitted registration details are shown below.</p>
            </div>
            <div className="flex flex-wrap gap-1.5" aria-label="Filter worker applications">
              {STATUS_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setStatusFilter(filter.id)}
                  aria-pressed={statusFilter === filter.id}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    statusFilter === filter.id
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {actionError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">{actionError}</p>}

          {visibleWorkers.length ? visibleWorkers.map((worker) => {
            const submittedDate = worker.submittedAt ? new Date(worker.submittedAt) : null;
            const submittedLabel = submittedDate && !Number.isNaN(submittedDate.getTime())
              ? submittedDate.toLocaleString()
              : 'Not provided';
            const statusClass = worker.status === 'approved'
              ? 'bg-emerald-50 text-emerald-700'
              : worker.status === 'rejected'
                ? 'bg-rose-50 text-rose-700'
                : 'bg-amber-50 text-amber-800';

            return (
              <article key={worker.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row">
                  {worker.photo ? (
                    <img src={worker.photo} alt={`${worker.name} submitted profile`} className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 object-cover" />
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <UserRound className="h-8 w-8" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{worker.name}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${statusClass}`}>
                        {worker.status}
                      </span>
                    </div>
                    <dl className="mt-3 grid gap-x-6 gap-y-2 text-xs sm:grid-cols-2">
                      <div><dt className="text-slate-500">Phone</dt><dd className="mt-0.5 font-semibold text-slate-800">{worker.phone}</dd></div>
                      <div><dt className="text-slate-500">Skill</dt><dd className="mt-0.5 font-semibold text-slate-800">{worker.skill}</dd></div>
                      <div><dt className="text-slate-500">City / area</dt><dd className="mt-0.5 font-semibold text-slate-800">{worker.area}</dd></div>
                      <div><dt className="text-slate-500">Experience</dt><dd className="mt-0.5 font-semibold text-slate-800">{worker.experience} years</dd></div>
                      <div><dt className="text-slate-500">Expected fee</dt><dd className="mt-0.5 font-semibold text-slate-800">PKR {Number(worker.fee).toLocaleString()}</dd></div>
                      <div><dt className="text-slate-500">Registered</dt><dd className="mt-0.5 font-semibold text-slate-800">{submittedLabel}</dd></div>
                    </dl>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap gap-2">
                    {worker.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => decide(worker.id, 'approved')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <BadgeCheck className="h-4 w-4" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => decide(worker.id, 'rejected')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"
                        >
                          <XCircle className="h-4 w-4" /> Reject
                        </button>
                      </>
                    )}
                  </div>

                  {confirmingDeleteId === worker.id ? (
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Confirm delete ${worker.name}`}>
                      <span className="text-xs font-medium text-rose-700">Delete this profile and its local chat?</span>
                      <button type="button" onClick={() => deleteWorker(worker.id)} className="rounded-lg bg-rose-700 px-3 py-2 text-xs font-bold text-white hover:bg-rose-800">
                        Delete permanently
                      </button>
                      <button type="button" onClick={() => setConfirmingDeleteId(null)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActionError('');
                        setConfirmingDeleteId(worker.id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" /> Delete worker
                    </button>
                  )}
                </div>
              </article>
            );
          }) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              {workers.length ? 'No worker applications in this status.' : 'No worker applications have been submitted yet.'}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
