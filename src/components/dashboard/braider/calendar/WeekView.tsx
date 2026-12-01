'use client'

import { useState, useEffect, useRef } from 'react'
import { ChevronDown } from 'lucide-react'
import TimeSlotPopup from './TimeSlotPopup'
import TeamMemberMenu from '../menus/TeamMemberMenu'
import type { CalendarAppointment, CalendarBlockedTime } from './types'

interface TeamMember {
    id: string
    name: string
    avatar?: string
    initials: string
    color: string
}

interface WeekViewProps {
    currentDate: Date
    viewType: 'week' | '3day'
    teamMembers?: TeamMember[]
    appointments?: CalendarAppointment[]
    blockedTimes?: CalendarBlockedTime[]
    onViewChange?: (view: 'Day' | 'Week' | 'Month') => void
    quickActionsEnabled?: boolean
    onAddAppointment?: (date: Date, time: string, teamMemberId?: string) => void
    onAddGroupAppointment?: (date: Date, time: string, teamMemberId?: string) => void
    onAddBlockedTime?: (date: Date, time: string, teamMemberId?: string) => void
    onOpenSettings?: () => void
}

const HOURS = Array.from({ length: 24 }, (_, i) =>
    `${i.toString().padStart(2, '0')}:00`
)

function getCurrentTimePosition(): { hour: number; minutes: number; formatted: string } {
    const now = new Date()
    const hour = now.getHours()
    const minutes = now.getMinutes()
    return {
        hour,
        minutes,
        formatted: `${hour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
    }
}

function getWeekDays(date: Date, count: number): Date[] {
    const days: Date[] = []
    const startOfWeek = new Date(date)

    if (count === 7) {
        // For full week, start from Monday
        const day = startOfWeek.getDay()
        const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1)
        startOfWeek.setDate(diff)
    }

    for (let i = 0; i < count; i++) {
        const d = new Date(startOfWeek)
        d.setDate(startOfWeek.getDate() + i)
        days.push(d)
    }

    return days
}

function isToday(date: Date): boolean {
    const today = new Date()
    return date.getDate() === today.getDate()
        && date.getMonth() === today.getMonth()
        && date.getFullYear() === today.getFullYear()
}

export default function WeekView({
    currentDate,
    viewType,
    teamMembers = [],
    appointments: _appointments = [],
    onViewChange,
    quickActionsEnabled = true,
    onAddAppointment,
    onAddGroupAppointment,
    onAddBlockedTime,
    onOpenSettings,
}: WeekViewProps) {
    const [currentTime, setCurrentTime] = useState(getCurrentTimePosition())
    const [popup, setPopup] = useState<{ isOpen: boolean; time: string; date: Date; position: { x: number; y: number } }>({
        isOpen: false,
        time: '',
        date: new Date(),
        position: { x: 0, y: 0 }
    })
    const [showTeamMenu, setShowTeamMenu] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(getCurrentTimePosition())
        }, 60000)
        return () => clearInterval(interval)
    }, [currentTime.hour])

    // Scroll to current time on mount
    useEffect(() => {
        if (scrollRef.current) {
            const hourElement = scrollRef.current.querySelector(`[data-hour="${currentTime.hour}"]`)
            if (hourElement) {
                hourElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }
        }
    }, [])

    const dayCount = viewType === '3day' ? 3 : 7
    const days = getWeekDays(currentDate, dayCount)
    const timeIndicatorTop = (currentTime.hour * 60 + currentTime.minutes) / 60 * 60

    const handleTimeSlotClick = (day: Date, hour: string, e: React.MouseEvent) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const clickY = e.clientY - rect.top
        const minuteOffset = Math.floor((clickY / rect.height) * 60)
        const minutes = minuteOffset.toString().padStart(2, '0')
        const time = `${hour.split(':')[0]}:${minutes}`

        if (quickActionsEnabled) {
            setPopup({
                isOpen: true,
                time,
                date: day,
                position: { x: e.clientX, y: e.clientY }
            })
        }
    }

    return (
        <div className="flex-1 flex overflow-hidden bg-[#111112] text-white">
            {/* Team member sidebar */}
            <div className="w-20 shrink-0 border-r border-white/10">
                {/* Empty cell for alignment with day headers */}
                <div className="h-14 border-b border-white/10" />

                {/* Team member avatar with dropdown arrow */}
                {teamMembers.map((member) => (
                    <div key={member.id} className="py-4 text-center relative">
                        <div className={`w-10 h-10 ${member.color} text-white rounded-full flex items-center justify-center mx-auto text-sm font-semibold`}>
                            {member.avatar ? (
                                <img src={member.avatar} alt={member.name} className="w-full h-full rounded-full object-cover" />
                            ) : (
                                member.initials
                            )}
                        </div>
                        <button
                            onClick={() => setShowTeamMenu(!showTeamMenu)}
                            className="text-xs text-white/60 mt-1 hover:text-white flex items-center justify-center gap-0.5 mx-auto"
                        >
                            <span>{member.name.split(' ')[0]}</span>
                            <ChevronDown className={`w-3 h-3 transition-transform ${showTeamMenu ? 'rotate-180' : ''}`} />
                        </button>
                        <p className="text-xs text-white/35">{member.name.split(' ')[1]}</p>

                        {showTeamMenu && (
                            <TeamMemberMenu
                                isOpen={showTeamMenu}
                                onClose={() => setShowTeamMenu(false)}
                                onViewChange={onViewChange}
                            />
                        )}
                    </div>
                ))}
            </div>

            {/* Main grid area */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Day headers - fixed at top */}
                <div className="flex border-b border-white/10 shrink-0">
                    {/* Time column spacer */}
                    <div className="w-14 shrink-0" />

                    {/* Day headers */}
                    {days.map((day, index) => {
                        const isTodayDate = isToday(day)
                        const dayName = day.toLocaleDateString('en-US', { weekday: 'long' })
                        const dayNumber = day.getDate()

                        return (
                            <div
                                key={index}
                                className="flex-1 h-14 flex items-center justify-center border-r border-white/10 last:border-r-0"
                            >
                                <div className="flex items-center gap-2">
                                    <span className={`
                                        w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                                        ${isTodayDate ? 'bg-[#6f5cff] text-white' : 'text-white/90'}
                                    `}>
                                        {dayNumber}
                                    </span>
                                    <span className={`text-sm ${isTodayDate ? 'text-[#8a76ff] font-medium' : 'text-white/55'}`}>
                                        {dayName}
                                    </span>
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* Scrollable time grid */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto">
                    <div className="flex relative">
                        {/* Time column */}
                        <div className="w-14 shrink-0">
                            {HOURS.map((hour, index) => (
                                <div
                                    key={hour}
                                    data-hour={index}
                                    className="h-15 flex items-start justify-end pr-2 -mt-2"
                                >
                                    <span className="text-xs text-white/35">{hour}</span>
                                </div>
                            ))}
                        </div>

                        {/* Day columns */}
                        {days.map((day, dayIndex) => {
                            const isTodayDate = isToday(day)

                            return (
                                <div
                                    key={dayIndex}
                                    className="flex-1 border-r border-white/10 last:border-r-0 relative"
                                >
                                    {HOURS.map((hour) => (
                                        <div
                                            key={hour}
                                            className="h-15 border-b border-white/10 hover:bg-white/5 cursor-pointer"
                                            onClick={(e) => handleTimeSlotClick(day, hour, e)}
                                        />
                                    ))}

                                    {/* Current time indicator - only on today's column */}
                                    {isTodayDate && (
                                        <div
                                            className="absolute left-0 right-0 z-20 pointer-events-none"
                                            style={{ top: `${timeIndicatorTop}px` }}
                                        >
                                            <div className="h-0.5 bg-red-500" />
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Time slot popup */}
            <TimeSlotPopup
                isOpen={popup.isOpen}
                time={popup.time}
                date={popup.date}
                position={popup.position}
                onClose={() => setPopup(prev => ({ ...prev, isOpen: false }))}
                onAddAppointment={() => onAddAppointment?.(popup.date, popup.time, teamMembers[0]?.id)}
                onAddGroupAppointment={() => onAddGroupAppointment?.(popup.date, popup.time, teamMembers[0]?.id)}
                onAddBlockedTime={() => onAddBlockedTime?.(popup.date, popup.time, teamMembers[0]?.id)}
                onOpenSettings={onOpenSettings}
            />
        </div>
    )
}
