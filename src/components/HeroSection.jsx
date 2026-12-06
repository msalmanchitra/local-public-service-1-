import {
  Search,
  Sparkles,
  X,
  ArrowRight,
  CheckCircle2,
  Clock,
  Building2,
  FileText,
  Receipt,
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
  const portalCopy = lang === 'ur'
    ? {
        eyebrow: 'شہری خدمات کا مرکز',
        title: 'شہر کی خدمات، اب ایک آسان جگہ پر۔',
        description: 'اپنے علاقے کی خدمات تلاش کریں، بلوں کے آپشن دیکھیں اور شہری مسائل کی اطلاع دیں۔',
        serviceDesk: 'شہری سہولت مرکز',
        serviceDeskDescription: 'آپ کی روزمرہ ضروریات کے لیے ایک قابلِ اعتماد جگہ',
        localServices: 'مقامی عوامی خدمات',
        simplePayments: 'آسان بل ادائیگی',
        trustedWorkers: 'تصدیق شدہ ورکرز'
      }
    : {
        eyebrow: 'THE CIVIC SERVICE DESK',
        title: 'Your city, made easier to navigate.',
        description: 'Find local services, explore bill payment, and report a civic issue — all in one place.',
        serviceDesk: 'Your public service portal',
        serviceDeskDescription: 'Clear, convenient access to the services you need.',
        localServices: 'Local public services',
        simplePayments: 'Simple bill payments',
        trustedWorkers: 'Trusted local workers'
      };

  return (
    <section id="home" className="relative isolate overflow-hidden bg-[#071923] text-white">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          highContrast
            ? 'bg-[radial-gradient(ellipse_at_75%_20%,rgba(245,158,11,0.2),transparent_38%)]'
            : 'bg-[radial-gradient(ellipse_at_78%_18%,rgba(16,185,129,0.24),transparent_34%),radial-gradient(ellipse_at_18%_95%,rgba(217,119,6,0.13),transparent_38%)]'
        }`}
      />
      <div className={`absolute inset-x-0 top-0 h-px ${highContrast ? 'bg-amber-400' : 'bg-gradient-to-r from-transparent via-amber-300/70 to-transparent'}`} />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-24 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pb-28">
        <div className="relative z-20">
          <div className={`mb-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] ${
            highContrast
              ? 'border-amber-300/50 bg-black text-amber-200'
              : 'border-emerald-300/20 bg-white/[0.06] text-emerald-200 shadow-[0_0_30px_rgba(16,185,129,0.08)]'
          }`}>
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>{t.heroBadge}</span>
          </div>

          <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-amber-300">{portalCopy.eyebrow}</p>
          <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {portalCopy.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            {portalCopy.description}
          </p>

          <div className="relative mt-8 max-w-2xl">
            <div className="flex items-center rounded-2xl border border-white/15 bg-white p-1.5 shadow-[0_20px_60px_rgba(0,0,0,0.28)] ring-1 ring-black/10">
              <Search className="ml-3 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear service search"
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-2xl">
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
                        className="flex w-full items-center justify-between border-b border-slate-100 px-4 py-3.5 transition last:border-0 hover:bg-emerald-50/60"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`rounded-xl border p-2 ${srv.color}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-slate-900">
                              {lang === 'en' ? srv.title : srv.titleUr}
                            </div>
                            <div className="text-xs text-slate-500">{srv.sla}</div>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400" />
                      </button>
                    );
                  })
                ) : (
                  <div className="p-4 text-center text-sm text-slate-500">
                    No matching service found. Try "Water", "Light", or "Certificate".
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="mr-1 text-slate-400">{t.quickSearchLabel}</span>
              {quickTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchQuery(tag)}
                  className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-slate-200 transition hover:border-emerald-300/40 hover:bg-emerald-300/10 hover:text-white"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:ml-auto">
          <div aria-hidden="true" className="absolute -inset-6 rounded-[2.5rem] bg-emerald-400/10 blur-3xl" />
          <div className={`relative overflow-hidden rounded-[2rem] border p-6 shadow-[0_30px_90px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8 ${
            highContrast ? 'border-amber-300/50 bg-black' : 'border-white/10 bg-white/[0.07]'
          }`}>
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-emerald-300/10 blur-3xl" aria-hidden="true" />
            <div className="relative flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-200/20 bg-amber-300/10 text-amber-200">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">CivicPulse</p>
                  <h2 className="mt-1 text-sm font-bold text-white sm:text-base">{portalCopy.serviceDesk}</h2>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                {lang === 'ur' ? 'آن لائن' : 'PORTAL'}
              </span>
            </div>

            <p className="relative mt-8 max-w-sm font-serif text-2xl leading-snug text-white sm:text-3xl">
              {portalCopy.serviceDeskDescription}
            </p>

            <div className="relative mt-8 space-y-3">
              {[
                { icon: FileText, label: portalCopy.localServices },
                { icon: Receipt, label: portalCopy.simplePayments },
                { icon: Users, label: portalCopy.trustedWorkers }
              ].map(({ icon: Icon, label }, index) => (
                <div key={label} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/10 px-3.5 py-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.07] text-emerald-200">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="flex-1 text-sm font-medium text-slate-200">{label}</span>
                  <CheckCircle2 className={`h-4 w-4 ${index === 0 ? 'text-amber-300' : 'text-emerald-300'}`} />
                </div>
              ))}
            </div>
            <div className="relative mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 text-amber-300" />
              <span>{lang === 'ur' ? 'آپ کے لیے بنایا گیا شہری پورٹل' : 'A considered, citizen-first experience'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-20 mx-auto -mt-10 max-w-6xl px-4 pb-2 sm:px-6">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/70 bg-white/95 p-3 shadow-[0_22px_55px_rgba(15,23,42,0.14)] backdrop-blur-lg sm:gap-4 sm:p-4 lg:grid-cols-4">
          {[
            { icon: CheckCircle2, label: 'Resolution Rate', value: '94.2%', color: 'text-emerald-700 bg-emerald-50' },
            { icon: Clock, label: 'Avg Response', value: '18 Hours', color: 'text-sky-700 bg-sky-50' },
            { icon: ShieldCheck, label: 'QR Verified', value: '100% Digital', color: 'text-indigo-700 bg-indigo-50' },
            { icon: Users, label: 'Citizens Served', value: '12,480+', color: 'text-amber-700 bg-amber-50' }
          ].map((stat) => {
            const StatIcon = stat.icon;
            return (
              <div key={stat.label} className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-50 sm:px-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.color}`}>
                  <StatIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase leading-tight tracking-wide text-slate-500 sm:text-[11px]">{stat.label}</div>
                  <div className="mt-0.5 text-base font-extrabold text-slate-900 sm:text-lg">{stat.value}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}