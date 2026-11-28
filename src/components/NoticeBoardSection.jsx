import { Calendar, FileText } from 'lucide-react';
import { NOTICES_DATA } from '../data/civicData';

export default function NoticeBoardSection({ t, onNotify }) {
  return (
    <section id="notices" className="py-14 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.noticesTitle}</h2>
        <p className="text-slate-600 mt-1 text-sm sm:text-base">{t.noticesSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {NOTICES_DATA.map((notice) => (
          <div key={notice.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  {notice.tag}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Calendar className="w-3.5 h-3.5" /> {notice.date}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">{notice.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{notice.summary}</p>
            </div>

            <button
              type="button"
              onClick={() => onNotify(`Opened official circular ${notice.id}`)}
              className="mt-5 pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-emerald-700 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Read Official Circular ({notice.id})</span>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}