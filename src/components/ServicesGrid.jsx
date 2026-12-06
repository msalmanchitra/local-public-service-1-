import { useState, useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { SERVICES_DATA } from '../data/civicData';

export default function ServicesGrid({ t, lang, onSelectService }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const categories = ['All', 'Utilities', 'Sanitation', 'Documents', 'Payments', 'Infrastructure'];

  const visibleServices = useMemo(() => {
    if (selectedCategory === 'All') return SERVICES_DATA;
    return SERVICES_DATA.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <section id="services" className="bg-[#f5f7f5] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-9 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-800">
              {lang === 'en' ? 'Services for everyday life' : 'روزمرہ کی شہری خدمات'}
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t.servicesTitle}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">{t.servicesSubtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2" aria-label="Filter services by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={selectedCategory === cat}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 ${
                  selectedCategory === cat
                    ? 'bg-[#0d342d] text-white shadow-sm'
                    : 'border border-slate-200 bg-white/80 text-slate-600 hover:border-emerald-300 hover:bg-white hover:text-emerald-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {visibleServices.map((srv) => {
            const Icon = srv.icon;
            return (
              <article
                key={srv.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectService(srv)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectService(srv);
                  }
                }}
                className="group relative flex w-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-[0_3px_14px_rgba(15,23,42,0.035)] transition duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-[0_18px_42px_rgba(15,23,42,0.1)] focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 sm:p-6"
              >
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-amber-300 to-transparent opacity-0 transition group-hover:opacity-100" />
                <div>
                  <div className="mb-5 flex items-start justify-between gap-3">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-sm ${srv.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                      {srv.sla}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-slate-900 transition group-hover:text-emerald-800">
                    {lang === 'en' ? srv.title : srv.titleUr}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {lang === 'en' ? srv.desc : srv.descUr}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-emerald-800">
                  <span>{lang === 'en' ? 'Apply / Report Now' : 'ابھی درخواست دیں'}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 transition group-hover:bg-emerald-700 group-hover:text-white">
                    <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}