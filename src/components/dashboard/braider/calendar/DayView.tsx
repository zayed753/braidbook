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

interface DayViewProps {
    currentDate: Date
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

// Generate hours from 00:00 to 23:00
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

function isToday(date: Date): boolean {
    const today = new Date()
    return date.getDate() === today.getDate()
        && date.getMonth() === today.getMonth()
        && date.getFullYear() === today.getFullYear()
}

export default function DayView({
    currentDate,
    teamMembers = [],
    appointments: _appointments = [],
    onViewChange,
    quickActionsEnabled = true,
    onAddAppointment,
    onAddGroupAppointment,
    onAddBlockedTime,
    onOpenSettings,
}: DayViewProps) {
    const [currentTime, setCurrentTime] = useState(getCurrentTimePosition())
    const [popup, setPopup] = useState<{ isOpen: boolean; time: string; position: { x: number; y: number } }>({
        isOpen: false,
        time: '',
        position: { x: 0, y: 0 }
    })
    const [showTeamMenu, setShowTeamMenu] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    // Update current time every minute
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(getCurrentTimePosition())
        }, 60000)
        return () => clearInterval(interval)
    }, [currentDate, currentTime.hour])

    // Scroll to current time on mount
    useEffect(() => {
        if (scrollRef.current && isToday(currentDate)) {
            const hourElement = scrollRef.current.querySelector(`[data-hour="${currentTime.hour}"]`)
            if (hourElement) {
                hourElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }
        }
    }, [])

    const showCurrentTime = isToday(currentDate)
    const timeIndicatorTop = (currentTime.hour * 60 + currentTime.minutes) / 60 * 60 // 60px per hour

    const handleTimeSlotClick = (hour: string, e: React.MouseEvent) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const clickY = e.clientY - rect.top
        const minuteOffset = Math.floor((clickY / rect.height) * 60)
        const minutes = minuteOffset.toString().padStart(2, '0')
        const time = `${hour.split(':')[0]}:${minutes}`

        if (quickActionsEnabled) {
            setPopup({
                isOpen: true,
                time,
                position: { x: e.clientX, y: e.clientY }
            })
        }
    }

    return (
        <div className="flex-1 flex flex-col overflow-hidden bg-[#111112] text-white">
            {/* Header with team member - centered with dropdown */}
            <div className="flex items-center justify-center py-6 border-b border-white/10 relative">
                <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 ${teamMembers[0]?.color || 'bg-orange-500'} text-white rounded-full flex items-center justify-center text-lg font-semibold mb-2`}>
                        {teamMembers[0]?.avatar ? (
                            <img src={teamMembers[0].avatar} alt={teamMembers[0].name} className="w-full h-full rounded-full object-cover" />
                        ) : (
                            teamMembers[0]?.initials || 'Z'
                        )}
                    </div>
                    <button
                        onClick={() => setShowTeamMenu(!showTeamMenu)}
                        className="flex items-center gap-1 text-sm font-medium text-white hover:text-white/80"
                    >
                        {teamMembers[0]?.name || 'Team member'}
                        <ChevronDown className={`w-4 h-4 transition-transform ${showTeamMenu ? 'rotate-180' : ''}`} />
                    </button>
                </div>

                {/* Team member menu dropdown */}
                {showTeamMenu && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 z-50">
                        <TeamMemberMenu
                            isOpen={showTeamMenu}
                            onClose={() => setShowTeamMenu(false)}
                            onViewChange={onViewChange}
                        />
                    </div>
                )}
            </div>

            {/* Scrollable time grid */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto">
                <div className="relative">
                    {HOURS.map((hour, index) => (
                        <div
                            key={hour}
                            data-hour={index}
                            className="flex border-b border-white/10"
                        >
                            {/* Time label */}
                            <div className="w-16 flex-shrink-0 text-right pr-3 pt-0 -mt-2">
                                <span className="text-xs text-white/35">{hour}</span>
                            </div>

                            {/* Time slot */}
                            <div
                                className="flex-1 h-[60px] hover:bg-white/5 cursor-pointer border-l border-white/10"
                                onClick={(e) => handleTimeSlotClick(hour, e)}
                            />
                        </div>
                    ))}

                    {/* Current time indicator */}
                    {showCurrentTime && (
                        <div
                            className="absolute left-16 right-0 flex items-center z-20 pointer-events-none"
                            style={{ top: `${timeIndicatorTop}px` }}
                        >
                            <div className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                                {currentTime.formatted}
                            </div>
                            <div className="flex-1 h-[2px] bg-red-500" />
                        </div>
                    )}
                </div>
            </div>

            {/* Time slot popup */}
            <TimeSlotPopup
                isOpen={popup.isOpen}
                time={popup.time}
                date={currentDate}
                position={popup.position}
                onClose={() => setPopup(prev => ({ ...prev, isOpen: false }))}
                onAddAppointment={() => onAddAppointment?.(currentDate, popup.time, teamMembers[0]?.id)}
                onAddGroupAppointment={() => onAddGroupAppointment?.(currentDate, popup.time, teamMembers[0]?.id)}
                onAddBlockedTime={() => onAddBlockedTime?.(currentDate, popup.time, teamMembers[0]?.id)}
                onOpenSettings={onOpenSettings}
            />
        </div>
    )
}
