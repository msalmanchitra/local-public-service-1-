import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';

export default function WorkerChatModal({ worker, messages, onClose, onSendMessage }) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!worker) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const saved = onSendMessage(worker.id, text);
    if (!saved) {
      setError('Unable to save this message in browser storage.');
      return;
    }
    setDraft('');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <section className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-emerald-300" />
            <div>
              <h2 className="text-sm font-bold">Chat with {worker.name}</h2>
              <p className="text-[11px] text-slate-300">{worker.skill} · {worker.area}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close chat" className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
            Demo chat: messages are saved in this browser only. They are not delivered to the worker without a live-chat backend.
          </p>
          {messages.map((message) => (
            <div key={message.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-600 px-3 py-2 text-sm text-white">
                <p className="whitespace-pre-wrap break-words">{message.text}</p>
                <time className="mt-1 block text-right text-[10px] text-emerald-100">
                  {new Date(message.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </time>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 border-t border-slate-200 bg-white p-3">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="Message"
            placeholder="Write a message..."
            className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button type="submit" aria-label="Send message" className="rounded-xl bg-emerald-600 px-3 text-white hover:bg-emerald-700">
            <Send className="h-4 w-4" />
          </button>
        </form>
        {error && <p role="alert" className="px-4 pb-3 text-xs text-rose-700">{error}</p>}
      </section>
    </div>
  );
}
