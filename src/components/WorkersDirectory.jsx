import { useMemo, useState } from 'react';
import { BadgeCheck, BriefcaseBusiness, Flag, MapPin, MessageCircle, Phone, UserRound } from 'lucide-react';

export default function WorkersDirectory({ workers, onOpenChat, onReportWorker }) {
  const [selectedSkill, setSelectedSkill] = useState(null);
  const approvedWorkers = useMemo(
    () => workers.filter((worker) => worker.status === 'approved'),
    [workers]
  );
  const skills = [...new Set(approvedWorkers.map((worker) => worker.skill))];
  const visibleWorkers = selectedSkill === null
    ? approvedWorkers
    : approvedWorkers.filter((worker) => worker.skill === selectedSkill);

  return (
    <section id="workers" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
            <BadgeCheck className="h-3.5 w-3.5" /> APPROVED LOCAL PROFESSIONALS
          </div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Find a Trusted Worker</h2>
          <p className="mt-1 text-sm text-slate-600">Browse worker profiles reviewed by CivicPulse admins.</p>
        </div>
        {skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5" aria-label="Filter workers by skill">
            <button
              type="button"
              onClick={() => setSelectedSkill(null)}
              aria-pressed={selectedSkill === null}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedSkill === null
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              All
            </button>
            {skills.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => setSelectedSkill(skill)}
                aria-pressed={selectedSkill === skill}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  selectedSkill === skill
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        )}
      </div>

      {visibleWorkers.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleWorkers.map((worker) => {
            const digits = worker.phone.replace(/\D/g, '');
            const whatsappNumber = digits.startsWith('00')
              ? digits.slice(2)
              : digits.startsWith('0')
                ? `92${digits.slice(1)}`
                : digits;
            return (
              <article key={worker.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start gap-3">
                  {worker.photo ? (
                    <img src={worker.photo} alt={`${worker.name} profile`} className="h-14 w-14 rounded-2xl border border-slate-200 object-cover" />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                      <UserRound className="h-7 w-7" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-slate-900">{worker.name}</h3>
                    <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600">
                  <p className="flex items-center gap-2 font-semibold text-slate-800">
                    <BriefcaseBusiness className="h-4 w-4 text-emerald-600" /> {worker.skill}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-slate-400" /> {worker.area}
                  </p>
                  <p>{worker.experience} years experience · PKR {Number(worker.fee).toLocaleString()}</p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                  <a href={`tel:${worker.phone}`} className="inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-green-50 px-2 py-2 text-xs font-semibold text-green-800 hover:bg-green-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenChat(worker)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-100 px-2 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => onReportWorker(worker)}
                    className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Flag className="h-3.5 w-3.5" /> Report Worker
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
          <UserRound className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            {approvedWorkers.length ? 'No approved workers in this skill category yet.' : 'No approved workers yet.'}
          </p>
          <p className="mt-1 text-xs text-slate-500">Approved profiles will appear here.</p>
        </div>
      )}
    </section>
  );
}
