import { Building2 } from 'lucide-react';

export default function Footer({ scrollToSection }) {
  return (
    <footer className="bg-slate-900 text-slate-400 py-10 px-4 sm:px-6 text-xs border-t border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5 text-slate-200 font-semibold">
          <Building2 className="w-5 h-5 text-emerald-400" />
          <div>
            <div className="text-sm font-bold text-white">CivicPulse Municipal Portal</div>
            <div className="text-[11px] text-slate-400 font-normal">Serving Citizens 24/7 • Helpline: 1339</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-slate-300">
          <button type="button" onClick={() => scrollToSection('services')} className="hover:text-emerald-400 cursor-pointer">
            Citizen Charter
          </button>
          <button type="button" onClick={() => scrollToSection('notices')} className="hover:text-emerald-400 cursor-pointer">
            Public Notices
          </button>
          <button type="button" onClick={() => scrollToSection('transparency')} className="hover:text-emerald-400 cursor-pointer">
            Open Data
          </button>
          <button type="button" onClick={() => scrollToSection('emergency')} className="hover:text-emerald-400 cursor-pointer">
            Emergency Directory
          </button>
        </div>

        <div className="text-slate-500">© 2026 CivicPulse Local Public Services</div>
      </div>
    </footer>
  );
}