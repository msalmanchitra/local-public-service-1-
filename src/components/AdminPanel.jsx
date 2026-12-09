import { useState } from 'react';
import { BadgeCheck, Flag, LogOut, ShieldCheck, Trash2, UserRound, XCircle } from 'lucide-react';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'terminated', label: 'Removed' }
];

const REPORT_FILTERS = [
  { id: 'all', label: 'All reports' },
  { id: 'pending', label: 'Pending' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'dismissed', label: 'Dismissed' }
];

export default function AdminPanel({ workers, workerReports = [], onDecision, onDelete, onReportStatus, onWarnWorker, onRemoveWorker, onLogout, onViewPublic }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [reportStatusFilter, setReportStatusFilter] = useState('all');
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);
  const [actionError, setActionError] = useState('');
  const pendingCount = workers.filter((worker) => worker.status === 'pending').length;
  const approvedCount = workers.filter((worker) => worker.status === 'approved').length;
  const rejectedCount = workers.filter((worker) => worker.status === 'rejected').length;
  const removedCount = workers.filter((worker) => worker.status === 'terminated').length;
  const pendingReportCount = workerReports.filter((report) => report.status === 'pending').length;
  const visibleWorkers = statusFilter === 'all'
    ? workers
    : workers.filter((worker) => worker.status === statusFilter);
  const visibleReports = reportStatusFilter === 'all'
    ? workerReports
    : workerReports.filter((report) => report.status === reportStatusFilter);

  const decide = async (workerId, status) => {
    if (!await onDecision(workerId, status)) {
      setActionError('Could not save that decision. Please try again.');
      return;
    }
    setActionError('');
  };

  const deleteWorker = async (workerId) => {
    if (!await onDelete(workerId)) {
      setActionError('Could not remove the worker. Please try again.');
      return;
    }
    setActionError('');
    setConfirmingDeleteId(null);
  };

  const logout = () => {
    if (!onLogout()) setActionError('Could not clear the admin session. Please try again.');
  };

  const updateReportStatus = async (reportId, status) => {
    if (!await onReportStatus(reportId, status)) {
      setActionError('Could not update this report. Please try again.');
      return;
    }
    setActionError('');
  };

  const warnWorker = async (workerId, reportId) => {
    if (!await onWarnWorker(workerId, reportId)) {
      setActionError('Could not issue a warning. Please try again.');
      return;
    }
    setActionError('');
  };

  const removeReportedWorker = async (workerId, reportId) => {
    if (!await onRemoveWorker(workerId, reportId)) {
      setActionError('Could not remove this worker. Please try again.');
      return;
    }
    setActionError('');
  };

  const renderWorkerActions = (worker) => (
    <div className="flex min-w-56 flex-wrap gap-2">
      {worker.status === 'pending' && (
        <>
          <button
            type="button"
            onClick={() => decide(worker.id, 'approved')}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-2 font-bold text-white hover:bg-emerald-700"
          >
            <BadgeCheck className="h-3.5 w-3.5" /> Approve
          </button>
          <button
            type="button"
            onClick={() => decide(worker.id, 'rejected')}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-2 font-bold text-rose-700 hover:bg-rose-50"
          >
            <XCircle className="h-3.5 w-3.5" /> Reject
          </button>
        </>
      )}
      {confirmingDeleteId === worker.id ? (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Confirm delete ${worker.name}`}>
          <span className="text-rose-700">Remove worker from public listings?</span>
          <button type="button" onClick={() => deleteWorker(worker.id)} className="rounded-lg bg-rose-700 px-2.5 py-2 font-bold text-white hover:bg-rose-800">
            Confirm removal
          </button>
          <button type="button" onClick={() => setConfirmingDeleteId(null)} className="rounded-lg border border-slate-200 px-2.5 py-2 font-semibold text-slate-700 hover:bg-slate-50">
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
          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-2 font-semibold text-rose-700 hover:bg-rose-50"
        >
          <Trash2 className="h-3.5 w-3.5" /> Remove
        </button>
      )}
    </div>
  );

  const renderReportActions = (report) => (
    report.status === 'pending' ? (
      <div className="grid min-w-48 grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => updateReportStatus(report.id, 'resolved')}
          className="rounded-lg bg-emerald-600 px-2.5 py-2 font-bold text-white hover:bg-emerald-700"
        >
          Resolve
        </button>
        <button
          type="button"
          onClick={() => updateReportStatus(report.id, 'dismissed')}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-semibold text-slate-700 hover:bg-slate-50"
        >
          Dismiss
        </button>
        <button
          type="button"
          onClick={() => warnWorker(report.workerId, report.id)}
          className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-2 font-bold text-amber-800 hover:bg-amber-100"
        >
          Issue warning
        </button>
        <button
          type="button"
          onClick={() => removeReportedWorker(report.workerId, report.id)}
          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 font-bold text-rose-700 hover:bg-rose-100"
        >
          Remove worker
        </button>
      </div>
    ) : (
      <span className="text-slate-400">No actions available</span>
    )
  );

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
              <ShieldCheck className="h-4 w-4" /> CivicPulse administration
            </div>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">Worker management</h1>
            <p className="mt-1 text-sm text-slate-500">Review applications, customer reports, and worker records.</p>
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

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Pending applications', value: pendingCount, color: 'text-amber-700' },
            { label: 'Approved workers', value: approvedCount, color: 'text-emerald-700' },
            { label: 'Pending reports', value: pendingReportCount, color: 'text-rose-700' },
            { label: 'Rejected / removed', value: rejectedCount + removedCount, color: 'text-slate-700' }
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
              <p className={`mt-1 text-2xl font-extrabold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {actionError && <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">{actionError}</p>}

        <section className="mb-8 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="inline-flex items-center gap-2 text-lg font-bold text-slate-900">
                <Flag className="h-5 w-5 text-rose-700" /> Customer reports
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Full report details, customer contact, evidence, and review status.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5" aria-label="Filter customer reports">
              {REPORT_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setReportStatusFilter(filter.id)}
                  aria-pressed={reportStatusFilter === filter.id}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    reportStatusFilter === filter.id
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {visibleReports.length ? (
            <>
            <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm xl:block">
              <table className="w-full min-w-[1200px] border-collapse text-left text-xs">
                <caption className="sr-only">Customer reports about workers, including evidence and review actions</caption>
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-bold">Report / submitted</th>
                    <th scope="col" className="px-4 py-3 font-bold">Worker</th>
                    <th scope="col" className="px-4 py-3 font-bold">Worker phone</th>
                    <th scope="col" className="px-4 py-3 font-bold">Reason</th>
                    <th scope="col" className="px-4 py-3 font-bold">Customer details</th>
                    <th scope="col" className="px-4 py-3 font-bold">Contact</th>
                    <th scope="col" className="px-4 py-3 font-bold">Evidence</th>
                    <th scope="col" className="px-4 py-3 font-bold">Status / reviewed</th>
                    <th scope="col" className="px-4 py-3 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleReports.map((report) => {
                    const submittedDate = report.submittedAt ? new Date(report.submittedAt) : null;
                    const submittedLabel = submittedDate && !Number.isNaN(submittedDate.getTime())
                      ? submittedDate.toLocaleString()
                      : 'Not provided';
                    const reviewedDate = report.reviewedAt ? new Date(report.reviewedAt) : null;
                    const reviewedLabel = reviewedDate && !Number.isNaN(reviewedDate.getTime())
                      ? reviewedDate.toLocaleString()
                      : null;
                    const statusClass = report.status === 'resolved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : report.status === 'dismissed'
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-rose-50 text-rose-700';

                    return (
                      <tr key={report.id} className="align-top text-slate-700 transition hover:bg-slate-50/80">
                        <th scope="row" className="px-4 py-3 text-left">
                          <p className="font-semibold text-slate-900">{report.id}</p>
                          <p className="mt-1 whitespace-nowrap text-slate-500">{submittedLabel}</p>
                        </th>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{report.workerName}</p>
                          <p className="mt-1 text-slate-500">ID: {report.workerId}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">{report.workerPhone || 'Not provided'}</td>
                        <td className="px-4 py-3 font-semibold text-rose-700">{report.reason}</td>
                        <td className="max-w-sm px-4 py-3">
                          <details className="max-w-sm">
                            <summary className="cursor-pointer font-semibold text-slate-700 hover:text-emerald-700">
                              Read report details
                            </summary>
                            <p className="mt-2 whitespace-pre-wrap break-words leading-5 text-slate-600">{report.details}</p>
                          </details>
                        </td>
                        <td className="px-4 py-3">{report.contact || 'Not provided'}</td>
                        <td className="px-4 py-3">
                          {report.evidence ? (
                            <a href={report.evidence} target="_blank" rel="noreferrer" aria-label={`Open evidence for report ${report.id}`}>
                              <img src={report.evidence} alt={`Evidence for ${report.workerName}`} className="h-14 w-20 rounded-lg border border-slate-200 object-cover" />
                            </a>
                          ) : (
                            <span className="text-slate-400">No evidence</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${statusClass}`}>
                            {report.status}
                          </span>
                          {reviewedLabel && <p className="mt-2 whitespace-nowrap text-slate-500">Reviewed {reviewedLabel}</p>}
                        </td>
                        <td className="px-4 py-3">{renderReportActions(report)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="grid gap-3 xl:hidden">
              {visibleReports.map((report) => {
                const submittedDate = report.submittedAt ? new Date(report.submittedAt) : null;
                const submittedLabel = submittedDate && !Number.isNaN(submittedDate.getTime())
                  ? submittedDate.toLocaleString()
                  : 'Not provided';
                const reviewedDate = report.reviewedAt ? new Date(report.reviewedAt) : null;
                const reviewedLabel = reviewedDate && !Number.isNaN(reviewedDate.getTime())
                  ? reviewedDate.toLocaleString()
                  : null;
                const statusClass = report.status === 'resolved'
                  ? 'bg-emerald-50 text-emerald-700'
                  : report.status === 'dismissed'
                    ? 'bg-slate-100 text-slate-600'
                    : 'bg-rose-50 text-rose-700';

                return (
                  <article key={report.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-all font-mono text-[11px] font-semibold text-slate-800">{report.id}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{submittedLabel}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${statusClass}`}>
                        {report.status}
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl bg-slate-50 p-3">
                      <p className="text-sm font-bold text-slate-900">{report.workerName}</p>
                      <p className="mt-1 break-all font-mono text-[10px] text-slate-500">Worker ID: {report.workerId}</p>
                      <p className="mt-2 text-xs text-slate-600">Worker phone: {report.workerPhone || 'Not provided'}</p>
                    </div>

                    <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                      <div className="min-w-0">
                        <dt className="font-medium text-slate-500">Reason</dt>
                        <dd className="mt-1 break-words font-semibold text-rose-700">{report.reason}</dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="font-medium text-slate-500">Customer contact</dt>
                        <dd className="mt-1 break-words font-semibold text-slate-800">{report.contact || 'Not provided'}</dd>
                      </div>
                    </dl>

                    <div className="mt-3 border-t border-slate-100 pt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Report details</p>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-5 text-slate-700">{report.details}</p>
                    </div>

                    {report.evidence && (
                      <a
                        href={report.evidence}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block"
                        aria-label={`Open evidence for report ${report.id}`}
                      >
                        <img src={report.evidence} alt={`Evidence for ${report.workerName}`} className="h-28 w-40 max-w-full rounded-xl border border-slate-200 object-cover" />
                      </a>
                    )}

                    {reviewedLabel && <p className="mt-3 text-[11px] text-slate-500">Reviewed: {reviewedLabel}</p>}
                    <div className="mt-4 border-t border-slate-100 pt-3">{renderReportActions(report)}</div>
                  </article>
                );
              })}
            </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              {workerReports.length ? 'No reports match this status.' : 'No customer reports have been submitted.'}
            </div>
          )}
        </section>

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

          {visibleWorkers.length ? (
            <>
            <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm xl:block">
              <table className="w-full min-w-[1100px] border-collapse text-left text-xs">
                <caption className="sr-only">Worker application details and admin actions</caption>
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-bold">Worker</th>
                    <th scope="col" className="px-4 py-3 font-bold">Phone</th>
                    <th scope="col" className="px-4 py-3 font-bold">Skill / Area</th>
                    <th scope="col" className="px-4 py-3 font-bold">Experience</th>
                    <th scope="col" className="px-4 py-3 font-bold">Expected fee</th>
                    <th scope="col" className="px-4 py-3 font-bold">Registered</th>
                    <th scope="col" className="px-4 py-3 font-bold">Status</th>
                    <th scope="col" className="px-4 py-3 font-bold">Warnings</th>
                    <th scope="col" className="px-4 py-3 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleWorkers.map((worker) => {
                    const submittedDate = worker.submittedAt ? new Date(worker.submittedAt) : null;
                    const submittedLabel = submittedDate && !Number.isNaN(submittedDate.getTime())
                      ? submittedDate.toLocaleString()
                      : 'Not provided';
                    const statusClass = worker.status === 'approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : worker.status === 'rejected'
                        ? 'bg-rose-50 text-rose-700'
                        : worker.status === 'terminated'
                          ? 'bg-slate-900 text-white'
                          : 'bg-amber-50 text-amber-800';
                    const warnings = Array.isArray(worker.warnings) ? worker.warnings : [];

                    return (
                      <tr key={worker.id} className="align-top text-slate-700">
                        <th scope="row" className="px-4 py-3 text-left">
                          <div className="flex min-w-44 items-center gap-3">
                            {worker.photo ? (
                              <img src={worker.photo} alt="" className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover" />
                            ) : (
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                                <UserRound className="h-5 w-5" aria-hidden="true" />
                              </span>
                            )}
                            <span className="min-w-0">
                              <span className="block font-bold text-slate-900">{worker.name}</span>
                              <span className="mt-1 block font-mono text-[10px] text-slate-500">{worker.id}</span>
                            </span>
                          </div>
                        </th>
                        <td className="whitespace-nowrap px-4 py-3">{worker.phone}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-800">{worker.skill}</p>
                          <p className="mt-1 text-slate-500">{worker.area}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">{worker.experience} years</td>
                        <td className="whitespace-nowrap px-4 py-3">PKR {Number(worker.fee).toLocaleString()}</td>
                        <td className="whitespace-nowrap px-4 py-3">{submittedLabel}</td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${statusClass}`}>
                            {worker.status}
                          </span>
                          {worker.status === 'terminated' && (
                            <p className="mt-2 text-[10px] text-slate-500">
                              Removed {worker.terminatedAt ? new Date(worker.terminatedAt).toLocaleString() : ''}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {warnings.length ? (
                            <details className="min-w-40">
                              <summary className="cursor-pointer font-semibold text-amber-700">
                                {warnings.length} warning{warnings.length === 1 ? '' : 's'}
                              </summary>
                              <ul className="mt-2 space-y-3">
                                {warnings.map((warning) => (
                                  <li key={warning.id} className="border-l-2 border-amber-300 pl-2">
                                    <p className="font-semibold text-slate-800">{warning.reason}</p>
                                    {warning.details && <p className="mt-1 whitespace-pre-wrap text-slate-600">{warning.details}</p>}
                                    {warning.reportId && <p className="mt-1 font-mono text-[10px] text-slate-500">Report: {warning.reportId}</p>}
                                    {warning.warnedAt && <p className="mt-1 text-[10px] text-slate-500">{new Date(warning.warnedAt).toLocaleString()}</p>}
                                  </li>
                                ))}
                              </ul>
                            </details>
                          ) : (
                            <span className="text-slate-400">None</span>
                          )}
                        </td>
                        <td className="px-4 py-3">{renderWorkerActions(worker)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="grid gap-3 xl:hidden">
              {visibleWorkers.map((worker) => {
                const submittedDate = worker.submittedAt ? new Date(worker.submittedAt) : null;
                const submittedLabel = submittedDate && !Number.isNaN(submittedDate.getTime())
                  ? submittedDate.toLocaleString()
                  : 'Not provided';
                const statusClass = worker.status === 'approved'
                  ? 'bg-emerald-50 text-emerald-700'
                  : worker.status === 'rejected'
                    ? 'bg-rose-50 text-rose-700'
                    : worker.status === 'terminated'
                      ? 'bg-slate-900 text-white'
                      : 'bg-amber-50 text-amber-800';
                const warnings = Array.isArray(worker.warnings) ? worker.warnings : [];

                return (
                  <article key={worker.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {worker.photo ? (
                          <img src={worker.photo} alt="" className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover" />
                        ) : (
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                            <UserRound className="h-6 w-6" aria-hidden="true" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <h3 className="break-words font-bold text-slate-900">{worker.name}</h3>
                          <p className="mt-1 break-all font-mono text-[10px] text-slate-500">{worker.id}</p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${statusClass}`}>
                        {worker.status}
                      </span>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 rounded-xl bg-slate-50 p-3 text-xs">
                      <div className="min-w-0">
                        <dt className="text-slate-500">Phone</dt>
                        <dd className="mt-1 break-words font-semibold text-slate-800">{worker.phone}</dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-slate-500">Skill</dt>
                        <dd className="mt-1 break-words font-semibold text-slate-800">{worker.skill}</dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-slate-500">City / area</dt>
                        <dd className="mt-1 break-words font-semibold text-slate-800">{worker.area}</dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-slate-500">Experience</dt>
                        <dd className="mt-1 font-semibold text-slate-800">{worker.experience} years</dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-slate-500">Expected fee</dt>
                        <dd className="mt-1 break-words font-semibold text-slate-800">PKR {Number(worker.fee).toLocaleString()}</dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-slate-500">Registered</dt>
                        <dd className="mt-1 break-words font-semibold text-slate-800">{submittedLabel}</dd>
                      </div>
                      {worker.status === 'terminated' && (
                        <div className="col-span-2 min-w-0">
                          <dt className="text-slate-500">Removed</dt>
                          <dd className="mt-1 break-words font-semibold text-slate-800">
                            {worker.terminatedAt ? new Date(worker.terminatedAt).toLocaleString() : 'Yes'}
                          </dd>
                        </div>
                      )}
                    </dl>

                    <div className="mt-3">
                      {warnings.length ? (
                        <details className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                          <summary className="cursor-pointer text-xs font-semibold text-amber-800">
                            View {warnings.length} warning{warnings.length === 1 ? '' : 's'}
                          </summary>
                          <ul className="mt-3 space-y-3">
                            {warnings.map((warning) => (
                              <li key={warning.id} className="border-l-2 border-amber-400 pl-3 text-xs">
                                <p className="font-semibold text-slate-800">{warning.reason}</p>
                                {warning.details && <p className="mt-1 whitespace-pre-wrap break-words text-slate-600">{warning.details}</p>}
                                {warning.reportId && <p className="mt-1 break-all font-mono text-[10px] text-slate-500">Report: {warning.reportId}</p>}
                                {warning.warnedAt && <p className="mt-1 text-[10px] text-slate-500">{new Date(warning.warnedAt).toLocaleString()}</p>}
                              </li>
                            ))}
                          </ul>
                        </details>
                      ) : (
                        <p className="text-xs text-slate-500">No admin warnings</p>
                      )}
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3">{renderWorkerActions(worker)}</div>
                  </article>
                );
              })}
            </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              {workers.length ? 'No worker applications in this status.' : 'No worker applications have been submitted yet.'}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
