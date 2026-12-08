import { Bell, Globe, Eye } from 'lucide-react';

export default function TopUtilityBar({ t, lang, setLang, largeFont, setLargeFont, highContrast, setHighContrast }) {
  return (
    <div className="border-b border-amber-300/15 bg-[#071923] px-3 py-2 text-xs text-slate-100 sm:px-4">
      <div className="max-w-7xl mx-auto flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2 font-medium text-amber-200">
          <Bell className="w-3.5 h-3.5 shrink-0 animate-pulse" />
          <span className="min-w-0 flex-1 truncate max-w-full sm:max-w-md md:max-w-xl">{t.alertText}</span>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1 text-slate-100 transition hover:bg-white/10"
            title="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>{lang === 'en' ? 'اردو' : 'English'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLargeFont(!largeFont)}
            aria-pressed={largeFont}
            className={`cursor-pointer rounded px-2 py-1 font-semibold transition ${
              largeFont
                ? 'bg-emerald-600 text-white'
                : 'border border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/10'
            }`}
            title="Toggle Larger Text"
          >
            Text Size A+
          </button>

          <button
            type="button"
            onClick={() => setHighContrast(!highContrast)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 transition ${
              highContrast
                ? 'bg-amber-300 font-semibold text-slate-950'
                : 'border border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/10'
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