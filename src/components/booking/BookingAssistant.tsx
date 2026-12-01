'use client'

import { useState } from 'react'
import { Loader2, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

export default function BookingAssistant() {
    const [message, setMessage] = useState('')
    const [hairGoal, setHairGoal] = useState('Knotless braids')
    const [budget, setBudget] = useState('$150–220')
    const [city, setCity] = useState('')
    const [reply, setReply] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    const askAssistant = async () => {
        if (!message.trim()) {
            toast.error('Tell us what you are looking for first.')
            return
        }

        setLoading(true)
        setReply(null)

        try {
            const response = await fetch('/api/ai/booking-assistant', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message, hairGoal, budget, city }),
            })

            const data = (await response.json()) as { reply?: string; fallback?: string; error?: string }
            const text = data.reply ?? data.fallback

            if (text) {
                setReply(text)
                if (data.error && data.fallback) {
                    toast.message('Using offline style tips', { description: data.error })
                }
            } else {
                toast.error(data.error ?? 'Assistant unavailable right now.')
            }
        } catch {
            toast.error('Could not reach the booking assistant.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="rounded-3xl border border-[#ece7e1] bg-white p-6 shadow-[0_20px_50px_rgba(20,20,20,0.06)] md:p-8">
            <div className="mb-5 flex items-start gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#141414] text-white">
                    <Sparkles className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-[#141414]">AI booking assistant</h2>
                    <p className="text-sm text-[#767676]">
                        Style and price guidance before you pick a braider. Works offline with helpful defaults when no AI key is set.
                    </p>
                </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
                <label className="text-sm font-medium text-[#141414] md:col-span-2">
                    What do you need?
                    <textarea
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        rows={3}
                        placeholder="e.g. Medium knotless for vacation, low tension, Brooklyn..."
                        className="mt-1 w-full rounded-2xl border border-[#e5e5e5] px-4 py-3 text-sm outline-none ring-[#6950F3] focus:ring-2"
                    />
                </label>
                <div className="space-y-3">
                    <label className="block text-sm font-medium text-[#141414]">
                        Style goal
                        <input
                            value={hairGoal}
                            onChange={(event) => setHairGoal(event.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#e5e5e5] px-3 py-2 text-sm outline-none ring-[#6950F3] focus:ring-2"
                        />
                    </label>
                    <label className="block text-sm font-medium text-[#141414]">
                        Budget
                        <input
                            value={budget}
                            onChange={(event) => setBudget(event.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#e5e5e5] px-3 py-2 text-sm outline-none ring-[#6950F3] focus:ring-2"
                        />
                    </label>
                    <label className="block text-sm font-medium text-[#141414]">
                        City (optional)
                        <input
                            value={city}
                            onChange={(event) => setCity(event.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#e5e5e5] px-3 py-2 text-sm outline-none ring-[#6950F3] focus:ring-2"
                        />
                    </label>
                </div>
            </div>

            <button
                type="button"
                onClick={askAssistant}
                disabled={loading}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#141414] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2a2725] disabled:opacity-60"
            >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Get suggestions
            </button>

            {reply ? (
                <div className="mt-5 rounded-2xl bg-[#faf8f5] p-4 text-sm leading-relaxed text-[#2a2725] whitespace-pre-wrap">
                    {reply}
                </div>
            ) : null}
        </section>
    )
}
