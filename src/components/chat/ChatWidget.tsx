'use client';

import { useState } from 'react';

interface ChatMessage {
    role: 'user' | 'assistant';
    text: string;
}
function renderSafeText(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-semibold text-slate-900">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    )
  );
}

export function ChatWidget() {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            role: 'assistant',
            text: 'Hi! I am the Lanka Books AI assistant. Ask me about books, branches, or store policies.',
        },
    ]);

    async function handleSend(e: React.FormEvent) {
        e.preventDefault();
        const trimmed = input.trim();
        if (!trimmed || loading) return;

        setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
        setInput('');
        setLoading(true);

        try {
            const history = messages.slice(1).slice(-6);
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: trimmed, history }),
            });

            const data = await res.json();
            const replyText = res.ok
                ? data.reply
                : data.error || 'Something went wrong. Please try again.';

            setMessages((prev) => [...prev, { role: 'assistant', text: replyText }]);
        } catch {
            setMessages((prev) => [
                ...prev,
                { role: 'assistant', text: 'Network error. Please use the Books page or call a branch.' },
            ]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed bottom-4 right-4 z-50">
            {open ? (
                <div className="flex h-[460px] w-[340px] flex-col overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-xl shadow-sky-200/60 sm:w-[380px]">
                    <div className="flex items-center justify-between bg-gradient-to-r from-sky-500 to-sky-600 px-4 py-3 text-white">
                        <div>
                            <p className="text-sm font-semibold">Lanka Books AI</p>
                            <p className="text-[11px] text-sky-100">AI assistant &middot; Answers may be imperfect</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="rounded-lg px-2 py-1 text-xs font-medium hover:bg-white/20"
                        >
                            Close
                        </button>
                    </div>

                    <div className="flex-1 space-y-3 overflow-y-auto bg-sky-50/30 p-3 text-sm">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`max-w-[85%] rounded-2xl px-3.5 py-2 whitespace-pre-wrap ${msg.role === 'user'
                                    ? 'ml-auto bg-sky-600 text-white'
                                    : 'mr-auto border border-sky-100 bg-white text-slate-800'
                                    }`}
                            >
                                {renderSafeText(msg.text)}
                            </div>
                        ))}
                        {loading && (
                            <div className="mr-auto rounded-2xl border border-sky-100 bg-white px-3.5 py-2 text-xs text-slate-500">
                                Thinking...
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSend} className="flex gap-2 border-t border-sky-100 bg-white p-2.5">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            maxLength={500}
                            placeholder="Ask about books or policies..."
                            className="flex-1 rounded-xl border border-sky-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-40"
                        >
                            Send
                        </button>
                    </form>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="rounded-full bg-gradient-to-r from-sky-500 to-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-300/60 transition hover:from-sky-600 hover:to-sky-700"
                >
                    Ask AI
                </button>
            )}
        </div>
    );
}