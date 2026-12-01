'use client'

import { useState, useEffect } from 'react'
import { format, addDays, isSameDay } from 'date-fns'
import { Clock, Loader2 } from 'lucide-react'
import { getAvailableSlots } from '@/lib/actions/booking-actions'

// Simple mock/local calendar for MVP as shadcn/ui might not be installed
function SimpleCalendar({ selected, onSelect }: { selected: Date, onSelect: (date: Date) => void }) {
    const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i))

    return (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {days.map((day) => (
                <button
                    key={day.toISOString()}
                    onClick={() => onSelect(day)}
                    className={`flex-shrink-0 w-20 py-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1 ${isSameDay(day, selected)
                        ? 'border-black bg-black text-white shadow-lg'
                        : 'border-zinc-100 hover:border-zinc-300 bg-white text-zinc-500'
                        }`}
                >
                    <span className="text-xs font-bold uppercase">{format(day, 'EEE')}</span>
                    <span className="text-xl font-black">{format(day, 'd')}</span>
                </button>
            ))}
        </div>
    )
}

import { getStudioDateKey, getStudioTimeZoneLabel, wallClockToUtc } from '@/lib/studio-timezone'

interface TimeSlotPickerProps {
    braiderId: string
    serviceId: string
    studioTimeZone: string
    onConfirm: (startTime: Date) => void
}

export default function TimeSlotPicker({ braiderId, serviceId, studioTimeZone, onConfirm }: TimeSlotPickerProps) {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date())
    const [slots, setSlots] = useState<string[]>([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        let cancelled = false

        async function loadSlots() {
            setLoading(true)
            const dateKey = getStudioDateKey(selectedDate, studioTimeZone)
            const result = await getAvailableSlots(braiderId, serviceId, dateKey, studioTimeZone)
            if (!cancelled) {
                setSlots(result.slots)
                setLoading(false)
            }
        }

        loadSlots()

        return () => {
            cancelled = true
        }
    }, [braiderId, serviceId, selectedDate, studioTimeZone])

    const handleSlotSelect = (timeStr: string) => {
        const dateKey = getStudioDateKey(selectedDate, studioTimeZone)
        onConfirm(wallClockToUtc(dateKey, timeStr, studioTimeZone))
    }

    return (
        <div className="space-y-12">
            <section className="space-y-6">
                <h2 className="text-2xl font-bold">Select Date</h2>
                <SimpleCalendar selected={selectedDate} onSelect={setSelectedDate} />
            </section>

            <section className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Select Time</h2>
                    <span className="text-sm font-bold text-zinc-400">Studio time · {getStudioTimeZoneLabel(studioTimeZone)}</span>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-zinc-300" /></div>
                ) : (
                    <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                        {slots.map((slot) => (
                            <button
                                key={slot}
                                onClick={() => handleSlotSelect(slot)}
                                className="py-4 border-2 border-zinc-100 rounded-2xl font-bold text-zinc-600 hover:border-black hover:text-black transition-all"
                            >
                                {slot}
                            </button>
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}
