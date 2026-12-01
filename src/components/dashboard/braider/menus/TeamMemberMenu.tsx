'use client'

import { Calendar, LayoutGrid, Calendar as CalendarIcon } from 'lucide-react'

interface TeamMemberMenuProps {
    isOpen: boolean
    onClose: () => void
    onViewChange?: (view: 'Day' | 'Week' | 'Month') => void
    onAddAppointment?: () => void
    onAddBlockedTime?: () => void
    onAddTimeOff?: () => void
    onViewTeamMember?: () => void
}

export default function TeamMemberMenu({
    isOpen,
    onClose,
    onViewChange,
    onAddAppointment,
    onAddBlockedTime,
    onAddTimeOff,
    onViewTeamMember
}: TeamMemberMenuProps) {
    if (!isOpen) return null

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-40"
                onClick={onClose}
            />

            {/* Menu */}
            <div className="absolute left-full top-0 ml-2 w-52 rounded-xl border border-white/10 bg-[#1b1b1d] py-2 text-white shadow-[0_16px_48px_rgba(0,0,0,0.45)] z-50">
                {/* View options */}
                <button
                    onClick={() => { onViewChange?.('Day'); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/6 transition-colors text-left"
                >
                    <Calendar className="w-4 h-4 text-white/45" />
                    <span className="text-sm text-white/90">Day view</span>
                </button>
                <button
                    onClick={() => { onViewChange?.('Week'); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/6 transition-colors text-left"
                >
                    <LayoutGrid className="w-4 h-4 text-white/45" />
                    <span className="text-sm text-white/90">Week view</span>
                </button>
                <button
                    onClick={() => { onViewChange?.('Month'); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/6 transition-colors text-left"
                >
                    <CalendarIcon className="w-4 h-4 text-white/45" />
                    <span className="text-sm text-white/90">Month view</span>
                </button>

                {/* Divider */}
                <div className="my-2 border-t border-white/10" />

                {/* Actions section */}
                <div className="px-4 py-1">
                    <span className="text-xs font-semibold text-white/45 uppercase tracking-wide">Actions</span>
                </div>

                <button
                    onClick={() => { onAddAppointment?.(); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/6 transition-colors text-left"
                >
                    <span className="text-sm text-white/90">Add appointment</span>
                </button>
                <button
                    onClick={() => { onAddBlockedTime?.(); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/6 transition-colors text-left"
                >
                    <span className="text-sm text-white/90">Add blocked time</span>
                </button>
                <button
                    onClick={() => { onAddTimeOff?.(); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/6 transition-colors text-left"
                >
                    <span className="text-sm text-white/90">Add time off</span>
                </button>
                <button
                    onClick={() => { onViewTeamMember?.(); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/6 transition-colors text-left"
                >
                    <span className="text-sm text-white/90">View team member</span>
                </button>
            </div>
        </>
    )
}
