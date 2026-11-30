import { useEffect, useState } from 'react';
import { Activity, ArrowUpRight, LoaderCircle, MapPin, Radio, Search, Users } from 'lucide-react';

const INITIAL_AREA = {
  id: 'karachi-demo',
  label: 'Gulshan-e-Iqbal, Karachi',
  signalKey: 'karachi'
};

const SIGNALS = {
  karachi: [
    { type: 'Water', typeUr: 'پانی', title: 'Low water pressure reported', titleUr: 'پانی کا پریشر کم ہونے کی اطلاع', detail: 'Block 7 · near the main market', detailUr: 'بلاک 7 · مرکزی بازار کے قریب', count: 18, severity: 'High' },
    { type: 'Roads', typeUr: 'سڑکیں', title: 'Street light outage', titleUr: 'اسٹریٹ لائٹ بند ہے', detail: 'University Road · 2 nearby reports', detailUr: 'یونیورسٹی روڈ · قریب 2 رپورٹس', count: 7, severity: 'Medium' }
  ],
  lahore: [
    { type: 'Sanitation', typeUr: 'صفائی', title: 'Waste collection missed', titleUr: 'کچرا اٹھانے والی گاڑی نہیں آئی', detail: 'Block H · collection point', detailUr: 'بلاک ایچ · کچرا جمع کرنے کی جگہ', count: 12, severity: 'Medium' },
    { type: 'Roads', typeUr: 'سڑکیں', title: 'Road damage reported', titleUr: 'سڑک ٹوٹنے کی اطلاع', detail: 'College Road · near the underpass', detailUr: 'کالج روڈ · انڈر پاس کے قریب', count: 5, severity: 'Low' }
  ],
  islamabad: [
    { type: 'Water', typeUr: 'پانی', title: 'Water supply interruption', titleUr: 'پانی کی فراہمی متاثر', detail: 'Street 24 · Sector G-11/2', detailUr: 'گلی 24 · سیکٹر جی-11/2', count: 9, severity: 'High' },
    { type: 'Sanitation', typeUr: 'صفائی', title: 'Blocked street drain', titleUr: 'گلی کی نالی بند ہے', detail: 'Markaz access road', detailUr: 'مرکز تک جانے والی سڑک', count: 4, severity: 'Medium' }
  ]
};

const COPY = {
  en: {
    badge: 'COMMUNITY SIGNALS',
    title: 'Mohalla Pulse',
    subtitle: 'See what neighbours are reporting nearby, then add your voice or send a formal report.',
    demo: 'Sample data for demo only · not live municipal alerts',
    area: 'Choose an area',
    searchPlaceholder: 'Search any city, town, sector or neighbourhood in Pakistan',
    searchHint: 'Type at least 3 letters',
    searching: 'Searching places…',
    searchError: 'Place search is temporarily unavailable. Please try again.',
    noResults: 'No matching places found in Pakistan.',
    noSignals: 'No sample reports for this area yet. You can still report a local issue.',
    reports: 'signals nearby',
    reportMultiple: 'Report multiple problems',
    reportMultipleHint: 'Select several problems in one form; each receives its own tracking ID.',
    confirm: 'I see this too',
    confirmed: 'Confirmed on this device',
    report: 'Report this issue',
    footer: 'Your confirmation is stored only in this browser demo; it is not sent to a city department.',
    attribution: 'Place names © OpenStreetMap contributors · Search by Photon'
  },
  ur: {
    badge: 'علاقے کی شہری اطلاعات',
    title: 'محلے کی نبض',
    subtitle: 'قریبی شہری مسائل دیکھیں، اپنی تصدیق شامل کریں یا باقاعدہ شکایت درج کریں۔',
    demo: 'صرف ڈیمو کے لیے نمونہ ڈیٹا · سرکاری لائیو الرٹس نہیں',
    area: 'علاقہ منتخب کریں',
    searchPlaceholder: 'پاکستان میں شہر، قصبہ، سیکٹر یا محلہ تلاش کریں',
    searchHint: 'کم از کم 3 حروف لکھیں',
    searching: 'علاقے تلاش ہو رہے ہیں…',
    searchError: 'علاقوں کی تلاش فی الحال دستیاب نہیں۔ دوبارہ کوشش کریں۔',
    noResults: 'پاکستان میں اس نام کا علاقہ نہیں ملا۔',
    noSignals: 'اس علاقے کے لیے ابھی نمونہ رپورٹس موجود نہیں۔ آپ مقامی مسئلے کی شکایت درج کر سکتے ہیں۔',
    reports: 'قریبی اطلاعات',
    reportMultiple: 'متعدد مسائل کی شکایت درج کریں',
    reportMultipleHint: 'ایک فارم میں کئی مسائل منتخب کریں؛ ہر مسئلے کا الگ ٹریکنگ نمبر ہوگا۔',
    confirm: 'مجھے بھی یہ مسئلہ ہے',
    confirmed: 'اس ڈیوائس سے تصدیق ہوگئی',
    report: 'اس مسئلے کی شکایت کریں',
    footer: 'آپ کی تصدیق صرف اس براؤزر ڈیمو میں محفوظ ہے؛ متعلقہ محکمے کو نہیں بھیجی جاتی۔',
    attribution: 'علاقوں کے نام © OpenStreetMap contributors · Photon تلاش'
  }
};

export default function MohallaPulse({ lang, onReportIssue, onReportMultiple }) {
  const [selectedArea, setSelectedArea] = useState(INITIAL_AREA);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchStatus, setSearchStatus] = useState('idle');
  const [confirmedSignals, setConfirmedSignals] = useState({});
  const copy = COPY[lang] || COPY.en;
  const isUrdu = lang === 'ur';
  const signals = SIGNALS[selectedArea.signalKey] || [];

  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length < 3) return undefined;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          q: query,
          countrycode: 'PK',
          limit: '8',
          lang: isUrdu ? 'ur' : 'en'
        });
        const response = await fetch(`https://photon.komoot.io/api/?${params}`, {
          signal: controller.signal
        });
        if (!response.ok) throw new Error(`Place search failed with status ${response.status}`);

        const data = await response.json();
        const places = (data.features || [])
          .filter((feature) => feature.properties?.countrycode?.toUpperCase() === 'PK')
          .map((feature) => {
            const place = feature.properties;
            const label = [place.name, place.district, place.city, place.state]
              .filter((part, index, parts) => part && parts.indexOf(part) === index)
              .join(', ');
            return {
              id: `${place.osm_type || 'place'}-${place.osm_id || label}`,
              label,
              city: place.city || place.district || place.name
            };
          })
          .filter((place) => place.label);
        setSearchResults(places);
        setSearchStatus('success');
      } catch (error) {
        if (error.name === 'AbortError') return;
        setSearchResults([]);
        setSearchStatus('error');
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, isUrdu]);

  const toggleConfirmation = (key) => {
    setConfirmedSignals((current) => ({ ...current, [key]: !current[key] }));
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
    setSearchStatus(event.target.value.trim().length >= 3 ? 'loading' : 'idle');
    setSearchResults([]);
  };

  const handleSelectPlace = (place) => {
    const city = place.city.toLowerCase();
    const signalKey = city.includes('karachi')
      ? 'karachi'
      : city.includes('lahore')
        ? 'lahore'
        : city.includes('islamabad')
          ? 'islamabad'
          : null;
    setSelectedArea({ ...place, signalKey });
    setSearchQuery('');
    setSearchResults([]);
    setSearchStatus('idle');
    setConfirmedSignals({});
  };

  return (
    <section id="mohalla-pulse" className="py-14 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 px-6 py-7 sm:px-8 sm:py-8 text-white">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 border border-emerald-300/25 px-3 py-1 text-[11px] font-bold tracking-wide text-emerald-200">
                <Radio className="w-3.5 h-3.5" />
                {copy.badge}
              </div>
              <h2 className={`mt-3 text-2xl sm:text-3xl font-extrabold ${isUrdu ? 'text-right' : ''}`}>{copy.title}</h2>
              <p className={`mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 ${isUrdu ? 'text-right' : ''}`}>{copy.subtitle}</p>
            </div>
            <div className="relative w-full lg:max-w-md">
              <label className="flex items-center gap-2 rounded-xl border border-white/15 bg-white px-3 py-2.5 text-sm">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="sr-only">{copy.area}</span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder={copy.searchPlaceholder}
                  className="min-w-0 w-full bg-transparent text-slate-900 placeholder:text-slate-500 outline-none"
                  autoComplete="off"
                />
                {searchStatus === 'loading' && <LoaderCircle className="w-4 h-4 text-emerald-600 animate-spin shrink-0" />}
              </label>
              {searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-800 shadow-xl">
                  {searchQuery.trim().length < 3 ? (
                    <p className="px-4 py-3 text-xs text-slate-500">{copy.searchHint}</p>
                  ) : searchStatus === 'loading' ? (
                    <p className="px-4 py-3 text-xs text-slate-500">{copy.searching}</p>
                  ) : searchStatus === 'error' ? (
                    <p role="alert" className="px-4 py-3 text-xs text-rose-700">{copy.searchError}</p>
                  ) : searchResults.length ? (
                    searchResults.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        onClick={() => handleSelectPlace(place)}
                        className="flex w-full items-start gap-2 border-b border-slate-100 px-4 py-3 text-left text-sm last:border-0 hover:bg-emerald-50 cursor-pointer"
                      >
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{place.label}</span>
                      </button>
                    ))
                  ) : searchStatus === 'success' ? (
                    <p className="px-4 py-3 text-xs text-slate-500">{copy.noResults}</p>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-6 py-5 sm:px-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span>{signals.length} {copy.reports}</span>
              <span className="text-slate-500 font-normal">· {selectedArea.label}</span>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800">{copy.demo}</span>
          </div>

          {signals.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              {signals.map((signal, index) => {
                const key = `${selectedArea.id}-${index}`;
                const confirmed = Boolean(confirmedSignals[key]);
                return (
                  <article key={key} className="rounded-2xl border border-slate-200 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap gap-1.5">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            signal.severity === 'High' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {signal.severity === 'High' ? (isUrdu ? 'زیادہ ترجیح' : 'HIGH PRIORITY') : (isUrdu ? 'معمول' : 'COMMUNITY REPORT')}
                          </span>
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">
                            {isUrdu ? signal.typeUr : signal.type}
                          </span>
                        </div>
                        <h3 className={`mt-3 font-bold text-slate-900 ${isUrdu ? 'text-right' : ''}`}>
                          {isUrdu ? signal.titleUr : signal.title}
                        </h3>
                        <p className={`mt-1 text-xs text-slate-500 ${isUrdu ? 'text-right' : ''}`}>
                          {isUrdu ? signal.detailUr : signal.detail}
                        </p>
                      </div>
                      <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-500">
                        <Users className="w-3.5 h-3.5" /> {signal.count + (confirmed ? 1 : 0)}
                      </span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => toggleConfirmation(key)}
                        aria-pressed={confirmed}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                          confirmed ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                        }`}
                      >
                        {confirmed ? copy.confirmed : copy.confirm}
                      </button>
                      <button
                        type="button"
                        onClick={() => onReportIssue(signal.type, selectedArea.label)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                      >
                        {copy.report} <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
              <p className="text-sm text-slate-600">{copy.noSignals}</p>
              <button
                type="button"
                onClick={() => onReportIssue(null, selectedArea.label)}
                className="mt-3 inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                {copy.report} <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-slate-600">{copy.reportMultipleHint}</p>
            <button
              type="button"
              onClick={() => onReportMultiple(selectedArea.label)}
              className="shrink-0 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
            >
              {copy.reportMultiple}
            </button>
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-slate-500">{copy.footer}</p>
          <p className="mt-2 text-[10px] text-slate-400">{copy.attribution}</p>
        </div>
      </div>
    </section>
  );
}
