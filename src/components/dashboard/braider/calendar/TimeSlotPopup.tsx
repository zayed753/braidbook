'use client'

import { X, Calendar, Users, Clock } from 'lucide-react'

interface TimeSlotPopupProps {
    isOpen: boolean
    time: string
    date: Date
    position: { x: number; y: number }
    onClose: () => void
    onAddAppointment?: () => void
    onAddGroupAppointment?: () => void
    onAddBlockedTime?: () => void
    onOpenSettings?: () => void
}

export default function TimeSlotPopup({
    isOpen,
    time,
    date,
    position,
    onClose,
    onAddAppointment,
    onAddGroupAppointment,
    onAddBlockedTime,
    onOpenSettings,
}: TimeSlotPopupProps) {
    if (!isOpen) return null

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-40"
                onClick={onClose}
            />

            {/* Popup */}
            <div
                className="fixed w-72 rounded-2xl border border-white/10 bg-[#1d1d1f] shadow-[0_16px_48px_rgba(0,0,0,0.45)] z-50"
                style={{
                    left: Math.min(position.x, window.innerWidth - 320),
                    top: Math.min(position.y, window.innerHeight - 280)
                }}
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-4 py-3 rounded-t-2xl">
                    <span className="text-sm font-semibold text-white">{date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })} {time}</span>
                    <button
                        onClick={onClose}
                        className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
                    >
                        <X className="w-4 h-4 text-white/60" />
                    </button>
                </div>

                {/* Actions */}
                <div className="py-2">
                    <button
                        onClick={() => { onAddAppointment?.(); onClose(); }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/8 transition-colors"
                    >
                        <Calendar className="w-5 h-5 text-white/60" />
                        <span className="text-sm text-white/90">Add appointment</span>
                    </button>
                    <button
                        onClick={() => { onAddGroupAppointment?.(); onClose(); }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/8 transition-colors"
                    >
                        <Users className="w-5 h-5 text-white/60" />
                        <span className="text-sm text-white/90">Add group appointment</span>
                    </button>
                    <button
                        onClick={() => { onAddBlockedTime?.(); onClose(); }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/8 transition-colors"
                    >
                        <Clock className="w-5 h-5 text-white/60" />
                        <span className="text-sm text-white/90">Add blocked time</span>
                    </button>
                </div>

                {/* Quick actions link */}
                <div className="px-4 py-3 border-t border-white/10">
                    <button type="button" onClick={() => { onOpenSettings?.(); onClose() }} className="text-sm text-[#8a76ff] hover:text-[#a796ff]">
                        Quick actions settings
                    </button>
                </div>
            </div>
        </>
    )
}
