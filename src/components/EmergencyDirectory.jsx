import { ShieldAlert, Phone, Copy } from 'lucide-react';
import { EMERGENCY_NUMBERS } from '../data/civicData';

export default function EmergencyDirectory({ t, onNotify }) {
  const copyNumber = (num) => {
    try {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(num);
      } else {
        const el = document.createElement('textarea');
        el.value = num;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
    } catch {
      // ignore
    }
    onNotify(`Copied helpline ${num} to clipboard`);
  };

  return (
    <section id="emergency" className="py-14 px-4 sm:px-6 bg-rose-50/60 border-t border-rose-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <ShieldAlert className="w-7 h-7 text-rose-600" />
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.emergencyTitle}</h2>
        </div>
        <p className="text-slate-600 mb-8 text-sm sm:text-base">{t.emergencySubtitle}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {EMERGENCY_NUMBERS.map((item) => (
            <div key={item.number} className="bg-white rounded-2xl p-5 border border-rose-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-bold">
                    {item.badge}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyNumber(item.number)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                    title="Copy Number"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-3xl font-black text-slate-900 tracking-tight">{item.number}</div>
                <div className="font-bold text-slate-800 mt-1">{item.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
              </div>

              <a
                href={`tel:${item.number}`}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call {item.number}</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}