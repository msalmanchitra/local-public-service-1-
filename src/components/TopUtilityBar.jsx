import { Bell, Globe, Eye } from 'lucide-react';

export default function TopUtilityBar({ t, lang, setLang, largeFont, setLargeFont, highContrast, setHighContrast }) {
  return (
    <div className="bg-slate-900 text-slate-100 text-xs py-2 px-4 border-b border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-amber-300 font-medium">
          <Bell className="w-3.5 h-3.5 shrink-0 animate-pulse" />
          <span className="truncate max-w-xs sm:max-w-md md:max-w-xl">{t.alertText}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-100 transition cursor-pointer"
            title="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>{lang === 'en' ? 'اردو' : 'English'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLargeFont(!largeFont)}
            className={`px-2 py-1 rounded transition cursor-pointer font-semibold ${
              largeFont ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="Toggle Larger Text"
          >
            A+
          </button>

          <button
            type="button"
            onClick={() => setHighContrast(!highContrast)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded transition cursor-pointer ${
              highContrast ? 'bg-amber-400 text-slate-950 font-semibold' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="Toggle High Contrast"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Contrast</span>
          </button>
        </div>
      </div>
    </div>
  );
}