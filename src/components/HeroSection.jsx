import {
  Search,
  Sparkles,
  X,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Users
} from 'lucide-react';

export default function HeroSection({
  t,
  lang,
  searchQuery,
  setSearchQuery,
  filteredServices,
  onSelectService,
  highContrast
}) {
  const quickTags = ['Street Light', 'Water', 'Certificate', 'Tax'];

  return (
    <section id="home" className="relative">
      <div
        className={`relative overflow-hidden pt-14 pb-24 sm:pt-20 sm:pb-28 px-4 sm:px-6 ${
          highContrast
            ? 'bg-slate-950 text-white border-b-2 border-amber-400'
            : 'bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white'
        }`}
      >
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.heroBadge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-4">
            {t.heroTitle}
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
            {t.heroSubtitle}
          </p>

          <div className="max-w-2xl mx-auto relative">
            <div className="flex items-center bg-white rounded-2xl p-1.5 shadow-2xl border border-slate-200">
              <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full px-3 py-2.5 text-slate-900 placeholder-slate-400 bg-transparent focus:outline-none text-sm sm:text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-slate-200 text-left overflow-hidden z-30">
                {filteredServices.length > 0 ? (
                  filteredServices.map((srv) => {
                    const Icon = srv.icon;
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => {
                          onSelectService(srv);
                          setSearchQuery('');
                        }}
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg border ${srv.color}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 text-sm">
                              {lang === 'en' ? srv.title : srv.titleUr}
                            </div>
                            <div className="text-xs text-slate-500">{srv.sla}</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                      </button>
                    );
                  })
                ) : (
                  <div className="p-4 text-sm text-slate-500 text-center">
                    No matching service found. Try "Water", "Light", or "Certificate".
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-slate-400">{t.quickSearchLabel}</span>
              {quickTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchQuery(tag)}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 transition cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Quick Stats Strip */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-12 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { icon: CheckCircle2, label: 'Resolution Rate', value: '94.2%', color: 'text-emerald-600 bg-emerald-50' },
            { icon: Clock, label: 'Avg Response', value: '18 Hours', color: 'text-sky-600 bg-sky-50' },
            { icon: ShieldCheck, label: 'QR Verified', value: '100% Digital', color: 'text-indigo-600 bg-indigo-50' },
            { icon: Users, label: 'Citizens Served', value: '12,480+', color: 'text-amber-600 bg-amber-50' }
          ].map((stat) => {
            const StatIcon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-lg flex items-center gap-3 hover:-translate-y-0.5 transition"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${stat.color}`}>
                  <StatIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-500 uppercase">{stat.label}</div>
                  <div className="text-lg font-extrabold text-slate-900">{stat.value}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}