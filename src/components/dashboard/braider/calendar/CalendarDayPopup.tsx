'use client'

import { CalendarDays, Clock3, X } from 'lucide-react'

interface CalendarDayPopupProps {
    isOpen: boolean
    date: Date
    position: { x: number; y: number }
    onClose: () => void
    onAddAppointment?: () => void
    onAddBlockedTime?: () => void
    onOpenDayView?: () => void
    onOpenSettings?: () => void
}

export default function CalendarDayPopup({
    isOpen,
    date,
    position,
    onClose,
    onAddAppointment,
    onAddBlockedTime,
    onOpenDayView,
    onOpenSettings,
}: CalendarDayPopupProps) {
    if (!isOpen) return null

    const label = date.toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
    })

    return (
        <>
            <div className="fixed inset-0 z-40" onClick={onClose} />

            <div
                className="fixed z-50 w-72 overflow-hidden rounded-2xl border border-white/10 bg-[#1d1d1f] shadow-[0_16px_48px_rgba(0,0,0,0.45)]"
                style={{
                    left: Math.min(position.x, window.innerWidth - 320),
                    top: Math.min(position.y, window.innerHeight - 280),
                }}
            >
                <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-5 py-4">
                    <span className="text-xl font-semibold text-white">{label}</span>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full p-1 text-white/65 transition-colors hover:bg-white/10 hover:text-white"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="px-3 py-3">
                    <button
                        type="button"
                        onClick={() => { onAddAppointment?.(); onClose() }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-white/86 transition-colors hover:bg-white/8"
                    >
                        <CalendarDays className="h-5 w-5 text-white/65" />
                        <span className="text-lg">Add appointment</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => { onAddBlockedTime?.(); onClose() }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-white/86 transition-colors hover:bg-white/8"
                    >
                        <Clock3 className="h-5 w-5 text-white/65" />
                        <span className="text-lg">Add blocked time</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => { onOpenDayView?.(); onClose() }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-white/86 transition-colors hover:bg-white/8"
                    >
                        <CalendarDays className="h-5 w-5 text-white/65" />
                        <span className="text-lg">Day view</span>
                    </button>
                </div>

                <div className="border-t border-white/10 px-5 py-4">
                    <button
                        type="button"
                        onClick={() => { onOpenSettings?.(); onClose() }}
                        className="text-lg text-[#8a76ff] transition-colors hover:text-[#a796ff]"
                    >
                        Quick actions settings
                    </button>
                </div>
            </div>
        </>
    )
}