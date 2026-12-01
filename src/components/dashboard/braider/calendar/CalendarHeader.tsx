'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, SlidersHorizontal, Settings, Calendar, ChevronDown, ChevronUp } from 'lucide-react'
import AddMenu from '../menus/AddMenu'

export type ViewType = 'Day' | '3 day' | 'Week' | 'Month'

interface CalendarHeaderProps {
    currentDate: Date
    viewType: ViewType
    onViewTypeChange: (viewType: ViewType) => void
    onPrevPeriod: () => void
    onNextPeriod: () => void
    onOpenFilters: () => void
    onOpenSettings: () => void
    onOpenWaitlist: () => void
    onAddAppointment: () => void
    onAddGroupAppointment: () => void
    onAddBlockedTime: () => void
    onAddQuickPayment: () => void
}

const viewOptions: ViewType[] = ['Day', '3 day', 'Week', 'Month']

function formatDateLabel(date: Date, viewType: ViewType): string {
    if (viewType === 'Day') {
        return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })
    }
    if (viewType === '3 day') {
        const endDate = new Date(date)
        endDate.setDate(date.getDate() + 2)
        return `${date.getDate()} - ${endDate.getDate()} ${date.toLocaleDateString('en-US', { month: 'short' })}, ${date.getFullYear()}`
    }
    if (viewType === 'Week') {
        const startOfWeek = new Date(date)
        const day = startOfWeek.getDay()
        const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1)
        startOfWeek.setDate(diff)
        const endOfWeek = new Date(startOfWeek)
        endOfWeek.setDate(startOfWeek.getDate() + 6)
        return `${startOfWeek.getDate()} - ${endOfWeek.getDate()} ${startOfWeek.toLocaleDateString('en-US', { month: 'short' })}, ${startOfWeek.getFullYear()}`
    }
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

export default function CalendarHeader({
    currentDate,
    viewType,
    onViewTypeChange,
    onPrevPeriod,
    onNextPeriod,
    onOpenFilters,
    onOpenSettings,
    onOpenWaitlist,
    onAddAppointment,
    onAddGroupAppointment,
    onAddBlockedTime,
    onAddQuickPayment,
}: CalendarHeaderProps) {
    const [showAddMenu, setShowAddMenu] = useState(false)
    const [showViewMenu, setShowViewMenu] = useState(false)

    const dateLabel = formatDateLabel(currentDate, viewType)

    return (
        <div className="flex items-center justify-between px-4 py-3 bg-[#111112] border-b border-white/10 text-white">
            {/* Left section - Period navigation only (no Today button, no people icon) */}
            <div className="flex items-center gap-3">
                {/* Period navigation */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={onPrevPeriod}
                        className="w-8 h-8 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors"
                    >
                        <ChevronLeft className="w-4 h-4 text-white/65" />
                    </button>
                    <span className="text-sm font-medium text-white min-w-35 text-center">
                        {dateLabel}
                    </span>
                    <button
                        onClick={onNextPeriod}
                        className="w-8 h-8 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors"
                    >
                        <ChevronRight className="w-4 h-4 text-white/65" />
                    </button>
                </div>

                {/* Filters */}
                <button
                    onClick={onOpenFilters}
                    className="w-9 h-9 rounded-full border border-white/15 hover:bg-white/8 flex items-center justify-center transition-colors"
                >
                    <SlidersHorizontal className="w-4 h-4 text-white/65" />
                </button>
            </div>

            {/* Right section - removed refresh icon */}
            <div className="flex items-center gap-3">
                {/* Settings */}
                <button
                    onClick={onOpenSettings}
                    className="w-9 h-9 rounded-full border border-white/15 hover:bg-white/8 flex items-center justify-center transition-colors"
                >
                    <Settings className="w-4 h-4 text-white/65" />
                </button>

                {/* Calendar picker / Waitlist */}
                <button
                    onClick={onOpenWaitlist}
                    className="w-9 h-9 rounded-full border border-white/15 hover:bg-white/8 flex items-center justify-center transition-colors"
                >
                    <Calendar className="w-4 h-4 text-white/65" />
                </button>

                {/* View type dropdown */}
                <div className="relative">
                    <button
                        onClick={() => setShowViewMenu(!showViewMenu)}
                        className="flex items-center gap-2 px-3 py-2 border border-white/15 rounded-lg hover:bg-white/8 transition-colors"
                    >
                        <span className="text-sm font-medium text-white/90">{viewType}</span>
                        {showViewMenu ? (
                            <ChevronUp className="w-4 h-4 text-white/50" />
                        ) : (
                            <ChevronDown className="w-4 h-4 text-white/50" />
                        )}
                    </button>

                    {showViewMenu && (
                        <>
                            <div
                                className="fixed inset-0 z-40"
                                onClick={() => setShowViewMenu(false)}
                            />
                            <div className="absolute right-0 top-full mt-2 w-36 rounded-xl border border-white/10 bg-[#1d1d1f] py-2 shadow-[0_16px_48px_rgba(0,0,0,0.45)] z-50">
                                {viewOptions.map((option) => (
                                    <button
                                        key={option}
                                        onClick={() => {
                                            onViewTypeChange(option)
                                            setShowViewMenu(false)
                                        }}
                                        className={`
                                            w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/8 transition-colors text-left
                                            ${viewType === option ? 'bg-white/8' : ''}
                                        `}
                                    >
                                        <Calendar className="w-4 h-4 text-white/60" />
                                        <span className="text-sm font-medium text-white/90">{option}</span>
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Add button */}
                <div className="relative">
                    <button
                        onClick={() => setShowAddMenu(!showAddMenu)}
                        className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-full hover:bg-white/90 transition-colors"
                    >
                        <span className="text-sm font-medium">Add</span>
                        <ChevronDown className="w-4 h-4" />
                    </button>

                    {showAddMenu && (
                        <AddMenu
                            onClose={() => setShowAddMenu(false)}
                            onAddAppointment={onAddAppointment}
                            onAddGroupAppointment={onAddGroupAppointment}
                            onAddBlockedTime={onAddBlockedTime}
                            onAddQuickPayment={onAddQuickPayment}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}
