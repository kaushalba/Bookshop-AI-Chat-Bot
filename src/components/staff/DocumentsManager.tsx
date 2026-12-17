'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface DocItem {
    id: string;
    title: string;
    content: string;
    visibility: 'public' | 'private';
    updated_at: string;
}

export function DocumentsManager({ initialDocuments }: { initialDocuments: DocItem[] }) {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [visibility, setVisibility] = useState<'public' | 'private'>('public');
    const [status, setStatus] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setStatus(null);
        try {
            const res = await fetch('/api/documents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content, visibility }),
            });
            const data = await res.json();
            if (!res.ok) {
                setStatus(`Error: ${data.error}`);
            } else {
                setStatus(`Saved! Indexed ${data.indexedChunks} chunk(s).`);
                setTitle('');
                setContent('');
                router.refresh();
            }
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: string) {
        const res = await fetch(`/api/documents?id=${id}`, { method: 'DELETE' });
        if (res.ok) router.refresh();
    }

    return (
        <div className="space-y-6">
            <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-sky-100 bg-white p-5 shadow-xs">
                <h2 className="text-base font-semibold text-slate-900">Add Policy / Event Document</h2>
                {status && <p className="text-sm font-medium text-sky-700">{status}</p>}
                <div className="grid gap-3 sm:grid-cols-3">
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        placeholder="Title (e.g. Return Policy)"
                        className="rounded-xl border border-sky-200 px-3.5 py-2 text-sm sm:col-span-2"
                    />
                    <select
                        value={visibility}
                        onChange={(e) => setVisibility(e.target.value as 'public' | 'private')}
                        className="rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm"
                    >
                        <option value="public">Public (Indexed for AI)</option>
                        <option value="private">Private (Staff only)</option>
                    </select>
                </div>
                <textarea
                    rows={4}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                    placeholder="Write the full policy or event details..."
                    className="w-full rounded-xl border border-sky-200 px-3.5 py-2 text-sm"
                />
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
                >
                    {saving ? 'Indexing...' : 'Save & Index'}
                </button>
            </form>

            <div className="space-y-3">
                {initialDocuments.map((doc) => (
                    <div key={doc.id} className="rounded-2xl border border-sky-100 bg-white p-4 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-slate-900">{doc.title}</h3>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${doc.visibility === 'public'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-slate-100 text-slate-600'
                                        }`}
                                >
                                    {doc.visibility}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleDelete(doc.id)}
                                className="text-xs font-medium text-red-600 hover:underline"
                            >
                                Delete
                            </button>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{doc.content}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}