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
    <section id="services" className="py-14 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.servicesTitle}</h2>
          <p className="text-slate-600 mt-1 text-sm sm:text-base">{t.servicesSubtitle}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleServices.map((srv) => {
          const Icon = srv.icon;
          return (
            <div
              key={srv.id}
              onClick={() => onSelectService(srv)}
              className="group bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-emerald-300 transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${srv.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                    {srv.sla}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition">
                  {lang === 'en' ? srv.title : srv.titleUr}
                </h3>
                <p className="text-slate-600 text-sm mt-2 leading-relaxed">
                  {lang === 'en' ? srv.desc : srv.descUr}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-700">
                <span>{lang === 'en' ? 'Apply / Report Now' : 'ابھی درخواست دیں'}</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}