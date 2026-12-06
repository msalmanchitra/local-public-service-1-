import { useState } from 'react';
import { MessageSquare, Sparkles, X, Send } from 'lucide-react';

export default function AICivicAssistant({ t, onOpenModal }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Assalam-o-Alaikum! Main CivicPulse AI hoon. Aap mujh se certificates, bills, ya shikayat darj karne ke bare mein pooch sakte hain.'
    }
  ]);

  const sendMessage = (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;

    let reply = 'Aap "Services" section se department select karein ya "+ Open Report Form" par click karke foran ticket banayein.';
    const q = query.toLowerCase();
    if (q.includes('certificate') || q.includes('birth')) {
      reply = 'Birth ya Domicile certificate ke liye "Certificates & Permits" card par click karein. Verification ke baad QR-verified PDF mil jata hai.';
    } else if (q.includes('light') || q.includes('water') || q.includes('pani') || q.includes('shikayat')) {
      reply = 'Fauri shikayat ke liye neeche "+ Open Report Form" par click karein, camera se photo khinchein aur apna ward number daalein.';
    }

    setMessages((prev) => [...prev, { role: 'user', text: query }, { role: 'bot', text: reply }]);
    setInput('');
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5">
      {open ? (
        <div className="flex max-h-[min(80vh,36rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96">
          <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex min-w-0 items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="truncate font-bold text-sm">{t.aiTitle}</span>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="text-slate-300 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="min-h-0 p-3 h-64 overflow-y-auto space-y-2.5 bg-slate-50 text-xs">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl leading-relaxed ${
                    m.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => sendMessage('Birth certificate kaise milega?')}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-[11px] text-slate-700 shrink-0 cursor-pointer"
            >
              Birth Certificate?
            </button>
            <button
              type="button"
              onClick={onOpenModal}
              className="px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[11px] text-emerald-700 font-semibold shrink-0 cursor-pointer"
            >
              + Open Report Form
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 border-t border-slate-200 flex items-center gap-2 bg-white"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.aiPlaceholder}
              className="min-w-0 flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button type="submit" className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white shadow-xl font-semibold text-sm transition cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span>AI Help</span>
        </button>
      )}
    </div>
  );
}