'use client'

import { useMemo, useState, useTransition } from 'react'
import { ChevronLeft, ChevronRight, Settings2, UserRoundPlus, X } from 'lucide-react'
import { createBlockedTime } from '@/lib/actions/dashboard-actions'
import type { CalendarAppointment, CalendarBlockedTime } from '../calendar/types'

interface BlockedTimeModalProps {
    isOpen: boolean
    initialDate: Date
    initialTime: string
    appointments: CalendarAppointment[]
    blockedTimes: CalendarBlockedTime[]
    demoMode?: boolean
    onClose: () => void
    onOpenSettings?: () => void
    onSuccess?: () => void
}

function startOfMonthGrid(date: Date) {
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1)
    const day = firstDay.getDay()
    const diff = firstDay.getDate() - day + (day === 0 ? -6 : 1)
    const start = new Date(firstDay)
    start.setDate(diff)
    return start
}

function isSameDay(left: Date, right: Date) {
    return left.getFullYear() === right.getFullYear()
        && left.getMonth() === right.getMonth()
        && left.getDate() === right.getDate()
}

function formatDateInput(date: Date) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export default function BlockedTimeModal({
    isOpen,
    initialDate,
    initialTime,
    appointments,
    blockedTimes,
    demoMode = false,
    onClose,
    onOpenSettings,
    onSuccess,
}: BlockedTimeModalProps) {
    const [monthDate, setMonthDate] = useState(new Date(initialDate))
    const [selectedDate, setSelectedDate] = useState(new Date(initialDate))
    const [startTime, setStartTime] = useState(initialTime)
    const [endTime, setEndTime] = useState(initialTime === '00:00' ? '23:59' : '18:00')
    const [title, setTitle] = useState('Blocked time')
    const [notes, setNotes] = useState('')
    const [isAllDay, setIsAllDay] = useState(initialTime === '00:00')
    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    const days = useMemo(() => {
        const first = startOfMonthGrid(monthDate)
        return Array.from({ length: 35 }, (_, index) => {
            const day = new Date(first)
            day.setDate(first.getDate() + index)
            return day
        })
    }, [monthDate])

    if (!isOpen) return null

    const handleSave = () => {
        setError(null)
        startTransition(async () => {
            const baseDate = formatDateInput(selectedDate)
            const formData = new FormData()
            formData.set('start_time', new Date(`${baseDate}T${isAllDay ? '00:00' : startTime}:00`).toISOString())
            formData.set('end_time', new Date(`${baseDate}T${isAllDay ? '23:59' : endTime}:00`).toISOString())
            formData.set('title', title)
            formData.set('notes', notes)
            formData.set('is_all_day', String(isAllDay))

            if (!demoMode) {
                const result = await createBlockedTime(formData)
                if (!result.success) {
                    setError(result.error || 'Unable to create blocked time.')
                    return
                }
            }

            onSuccess?.()
            onClose()
        })
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/45 text-white" onClick={onClose}>
            <div className="absolute inset-3 overflow-hidden rounded-[30px] border border-white/10 bg-[#0b0b0c] shadow-[0_28px_80px_rgba(0,0,0,0.55)]" onClick={(event) => event.stopPropagation()}>
                <div className="flex h-18 items-center justify-center bg-[linear-gradient(90deg,#5d45ff_0%,#7a5cff_100%)] px-6 py-5 text-2xl font-semibold">
                    <span>Select a time to block</span>
                    <button type="button" onClick={onClose} className="absolute right-5 rounded-full p-1 text-white/90 hover:bg-white/10">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="flex h-[calc(100vh-72px)]">
                    <div className="flex-1 overflow-hidden">
                        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                            <div className="flex items-center gap-3">
                                <button type="button" className="rounded-full border border-white/15 px-5 py-2 text-lg text-white/90">Today</button>
                                <div className="flex items-center overflow-hidden rounded-full border border-white/15">
                                    <button type="button" onClick={() => setMonthDate((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))} className="px-4 py-2 text-white/75 hover:bg-white/5"><ChevronLeft className="h-5 w-5" /></button>
                                    <div className="min-w-45 border-l border-r border-white/10 px-6 py-2 text-center text-lg">{monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div>
                                    <button type="button" onClick={() => setMonthDate((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))} className="px-4 py-2 text-white/75 hover:bg-white/5"><ChevronRight className="h-5 w-5" /></button>
                                </div>
                                <button type="button" className="rounded-full border border-white/15 p-3 text-white/70"><UserRoundPlus className="h-5 w-5" /></button>
                                <button type="button" onClick={onOpenSettings} className="rounded-full border border-white/15 p-3 text-white/70"><Settings2 className="h-5 w-5" /></button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 border-b border-white/10 text-center text-lg text-white/65">
                            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                                <div key={day} className="border-r border-white/10 px-4 py-3 last:border-r-0">{day}</div>
                            ))}
                        </div>

                        <div className="grid h-[calc(100%-118px)] grid-cols-7 grid-rows-5">
                            {days.map((day) => {
                                const dayAppointments = appointments.filter((appointment) => isSameDay(new Date(appointment.startTime), day)).slice(0, 2)
                                const hasBlocked = blockedTimes.some((blockedTime) => isSameDay(new Date(blockedTime.startTime), day))

                                return (
                                    <button
                                        key={day.toISOString()}
                                        type="button"
                                        onClick={() => setSelectedDate(day)}
                                        className={`relative border-b border-r border-white/10 p-2 text-left transition-colors ${isSameDay(day, selectedDate) ? 'bg-[#29235e]' : 'bg-[#111112] hover:bg-white/5'} ${day.getMonth() !== monthDate.getMonth() ? 'text-white/35' : 'text-white'}`}
                                    >
                                        {hasBlocked && <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0,rgba(255,255,255,0.05)_4px,transparent_4px,transparent_10px)]" />}
                                        <span className="relative z-10 text-lg font-medium">{day.getDate()}</span>
                                        <div className="relative z-10 mt-3 space-y-2">
                                            {dayAppointments.map((appointment) => (
                                                <div key={appointment.id} className="truncate rounded-md bg-[#69d0ff] px-2 py-1 text-xs font-medium text-[#062130]">
                                                    {new Date(appointment.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })} {appointment.clientName}
                                                </div>
                                            ))}
                                        </div>
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    <aside className="w-90 border-l border-white/10 bg-[#121214] p-6">
                        <h3 className="text-2xl font-semibold">Blocked time details</h3>
                        <p className="mt-2 text-sm text-white/55">Choose a day and save the blocked window to your calendar.</p>

                        <div className="mt-6 space-y-4">
                            <label className="block">
                                <span className="mb-2 block text-sm text-white/60">Date</span>
                                <input type="date" value={formatDateInput(selectedDate)} onChange={(event) => setSelectedDate(new Date(`${event.target.value}T12:00:00`))} className="w-full rounded-xl border border-white/10 bg-[#181818] px-4 py-3 outline-none" />
                            </label>
                            <label className="block">
                                <span className="mb-2 block text-sm text-white/60">Title</span>
                                <input value={title} onChange={(event) => setTitle(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#181818] px-4 py-3 outline-none" />
                            </label>
                            <label className="flex items-center justify-between rounded-xl border border-white/10 bg-[#181818] px-4 py-3">
                                <span className="text-sm text-white/80">All day block</span>
                                <input type="checkbox" checked={isAllDay} onChange={(event) => setIsAllDay(event.target.checked)} className="h-4 w-4 rounded" />
                            </label>
                            {!isAllDay && (
                                <div className="grid grid-cols-2 gap-3">
                                    <label className="block">
                                        <span className="mb-2 block text-sm text-white/60">Start</span>
                                        <input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#181818] px-4 py-3 outline-none" />
                                    </label>
                                    <label className="block">
                                        <span className="mb-2 block text-sm text-white/60">End</span>
                                        <input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#181818] px-4 py-3 outline-none" />
                                    </label>
                                </div>
                            )}
                            <label className="block">
                                <span className="mb-2 block text-sm text-white/60">Notes</span>
                                <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={5} className="w-full rounded-xl border border-white/10 bg-[#181818] px-4 py-3 outline-none" />
                            </label>
                        </div>

                        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

                        <div className="mt-6 flex gap-3">
                            <button type="button" onClick={onClose} className="flex-1 rounded-full border border-white/10 px-5 py-3 text-sm text-white/75 hover:bg-white/5">Cancel</button>
                            <button type="button" disabled={isPending} onClick={handleSave} className="flex-1 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black disabled:bg-white/20 disabled:text-white/45">{isPending ? 'Saving...' : 'Save blocked time'}</button>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    )
}