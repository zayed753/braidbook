'use client'

import AppointmentChip from './AppointmentChip'
import type { CalendarAppointment, CalendarBlockedTime } from './types'

interface CalendarGridProps {
    currentDate: Date
    appointments?: CalendarAppointment[]
    blockedTimes?: CalendarBlockedTime[]
    onDateClick?: (date: Date, position: { x: number; y: number }) => void
    onAppointmentClick?: (appointment: CalendarAppointment) => void
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function getMonthDays(date: Date): (Date | null)[][] {
    const year = date.getFullYear()
    const month = date.getMonth()

    // First day of the month
    const firstDay = new Date(year, month, 1)
    // Last day of the month
    const lastDay = new Date(year, month + 1, 0)

    // Get the day of week for the first day (0 = Sunday, adjust to Monday = 0)
    let firstDayOfWeek = firstDay.getDay()
    firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1

    const weeks: (Date | null)[][] = []
    let currentWeek: (Date | null)[] = []

    // Add empty cells for days before the first of the month
    for (let i = 0; i < firstDayOfWeek; i++) {
        // Get the date from previous month
        const prevMonthDay = new Date(year, month, 1 - (firstDayOfWeek - i))
        currentWeek.push(prevMonthDay)
    }

    // Add all days of the month
    for (let day = 1; day <= lastDay.getDate(); day++) {
        currentWeek.push(new Date(year, month, day))

        if (currentWeek.length === 7) {
            weeks.push(currentWeek)
            currentWeek = []
        }
    }

    // Fill remaining days of the last week
    if (currentWeek.length > 0) {
        let nextMonthDay = 1
        while (currentWeek.length < 7) {
            currentWeek.push(new Date(year, month + 1, nextMonthDay++))
        }
        weeks.push(currentWeek)
    }

    // Ensure we have at least 5 weeks for consistent layout
    while (weeks.length < 5) {
        const lastWeek = weeks[weeks.length - 1]
        const lastDate = lastWeek[6]
        const newWeek: Date[] = []
        for (let i = 1; i <= 7; i++) {
            newWeek.push(new Date(lastDate!.getFullYear(), lastDate!.getMonth(), lastDate!.getDate() + i))
        }
        weeks.push(newWeek)
    }

    return weeks
}

function isSameDay(date1: Date, date2: Date): boolean {
    return date1.getDate() === date2.getDate()
        && date1.getMonth() === date2.getMonth()
        && date1.getFullYear() === date2.getFullYear()
}

function isToday(date: Date): boolean {
    return isSameDay(date, new Date())
}

function isCurrentMonth(date: Date, currentDate: Date): boolean {
    return date.getMonth() === currentDate.getMonth()
}

export default function CalendarGrid({ currentDate, appointments = [], blockedTimes = [], onDateClick, onAppointmentClick }: CalendarGridProps) {
    const weeks = getMonthDays(currentDate)

    const getAppointmentsForDate = (date: Date) => {
        return appointments.filter(apt => isSameDay(new Date(apt.startTime), date))
    }

    const hasBlockedTime = (date: Date) => {
        return blockedTimes.some((blockedTime) => isSameDay(new Date(blockedTime.startTime), date))
    }

    return (
        <div className="flex-1 overflow-auto bg-[#111112]">
            {/* Days header */}
            <div className="grid grid-cols-7 border-b border-white/10 sticky top-0 bg-[#111112] z-10">
                {DAYS.map((day) => (
                    <div key={day} className="px-4 py-3 text-xs font-medium text-white/55 border-r border-white/10 last:border-r-0">
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar grid */}
            <div className="flex flex-col">
                {weeks.map((week, weekIndex) => (
                    <div key={weekIndex} className="grid grid-cols-7 border-b border-white/10 last:border-b-0">
                        {week.map((date, dayIndex) => {
                            const dayAppointments = date ? getAppointmentsForDate(date) : []
                            const isCurrentMonthDay = date ? isCurrentMonth(date, currentDate) : false
                            const isTodayDate = date ? isToday(date) : false
                            const blockedDate = date ? hasBlockedTime(date) : false

                            return (
                                <div
                                    key={dayIndex}
                                    onClick={(event) => date && onDateClick?.(date, { x: event.clientX, y: event.clientY })}
                                    className={`
                                        relative min-h-[132px] p-2 border-r border-white/10 last:border-r-0 cursor-pointer
                                        hover:bg-white/5 transition-colors bg-[#111112]
                                    `}
                                >
                                    {date && (
                                        <>
                                            {blockedDate && <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0,rgba(255,255,255,0.05)_4px,transparent_4px,transparent_10px)]" />}
                                            {/* Date number */}
                                            <div className="relative z-10 flex items-center gap-2 mb-2">
                                                <span
                                                    className={`
                                                        text-sm font-medium
                                                        ${!isCurrentMonthDay ? 'text-white/25' : 'text-white/90'}
                                                        ${isTodayDate ? 'w-7 h-7 bg-[#6f5cff] text-white rounded-full flex items-center justify-center' : ''}
                                                    `}
                                                >
                                                    {date.getDate()}
                                                </span>
                                                {/* Show "1 January" on first of month */}
                                                {date.getDate() === 1 && (
                                                    <span className="text-xs text-white/40">
                                                        {date.toLocaleDateString('en-US', { month: 'long' })}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Appointments */}
                                            <div className="relative z-10 space-y-1 max-h-[72px] overflow-hidden">
                                                {dayAppointments.slice(0, 2).map((apt) => (
                                                    <AppointmentChip
                                                        key={apt.id}
                                                        time={new Date(apt.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                                                        clientName={apt.clientName}
                                                        variant={apt.status === 'completed' ? 'teal' : 'blue'}
                                                        onClick={() => onAppointmentClick?.(apt)}
                                                    />
                                                ))}
                                                {dayAppointments.length > 2 ? (
                                                    <p className="px-1 text-[11px] font-medium text-white/45">+{dayAppointments.length - 2} more</p>
                                                ) : null}
                                            </div>
                                        </>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                ))}
            </div>
        </div>
    )
}
