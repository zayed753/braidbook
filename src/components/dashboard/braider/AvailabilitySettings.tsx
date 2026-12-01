'use client'

import { useState } from 'react'
import { updateAvailability } from '@/lib/actions/availability-actions'
import { Save, Loader2, Clock } from 'lucide-react'
import { toast } from 'sonner'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

interface Availability {
    day_of_week: number
    start_time: string
    end_time: string
}

interface AvailabilitySettingsProps {
    braiderId: string
    initialAvailability: Availability[]
}

export default function AvailabilitySettings({ braiderId, initialAvailability }: AvailabilitySettingsProps) {
    const [schedule, setSchedule] = useState<Availability[]>(
        DAYS.map((_, i) => {
            const existing = initialAvailability.find(a => a.day_of_week === i)
            return existing || { day_of_week: i, start_time: '09:00', end_time: '17:00' }
        })
    )
    const [loading, setLoading] = useState(false)
    const [activeDays, setActiveDays] = useState<number[]>(
        initialAvailability.map(a => a.day_of_week)
    )

    const toggleDay = (dayIndex: number) => {
        if (activeDays.includes(dayIndex)) {
            setActiveDays(activeDays.filter(d => d !== dayIndex))
        } else {
            setActiveDays([...activeDays, dayIndex])
        }
    }

    const updateTime = (dayIndex: number, field: 'start_time' | 'end_time', value: string) => {
        setSchedule(schedule.map(s => s.day_of_week === dayIndex ? { ...s, [field]: value } : s))
    }

    async function handleSave() {
        setLoading(true)
        const activeSchedule = schedule.filter(s => activeDays.includes(s.day_of_week))
        const result = await updateAvailability(braiderId, activeSchedule)
        if (result.success) {
            toast.success('Availability updated')
        } else {
            toast.error(result.error ?? 'Could not update availability')
        }
        setLoading(false)
    }

    return (
        <div className="bg-white border border-zinc-200 rounded-2xl p-8 space-y-8">
            <div>
                <h2 className="text-2xl font-bold mb-2">Availability</h2>
                <p className="text-zinc-500">Set your weekly working hours. If a day is not selected, you will be shown as unavailable.</p>
            </div>

            <div className="space-y-4">
                {DAYS.map((day, i) => (
                    <div key={day} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-zinc-50 rounded-xl gap-4">
                        <div className="flex items-center gap-3 min-w-[140px]">
                            <input
                                type="checkbox"
                                checked={activeDays.includes(i)}
                                onChange={() => toggleDay(i)}
                                className="w-5 h-5 accent-black rounded"
                            />
                            <span className={`font-semibold ${activeDays.includes(i) ? 'text-black' : 'text-zinc-400'}`}>
                                {day}
                            </span>
                        </div>

                        {activeDays.includes(i) ? (
                            <div className="flex items-center gap-2 flex-grow justify-end">
                                <input
                                    type="time"
                                    value={schedule[i].start_time}
                                    onChange={(e) => updateTime(i, 'start_time', e.target.value)}
                                    className="px-3 py-2 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-black"
                                />
                                <span className="text-zinc-400">to</span>
                                <input
                                    type="time"
                                    value={schedule[i].end_time}
                                    onChange={(e) => updateTime(i, 'end_time', e.target.value)}
                                    className="px-3 py-2 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-black"
                                />
                            </div>
                        ) : (
                            <div className="flex-grow text-right italic text-zinc-400 text-sm">Unavailable</div>
                        )}
                    </div>
                ))}
            </div>

            <button
                onClick={handleSave}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-4 bg-black text-white rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-all text-lg shadow-xl shadow-black/10"
            >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Save className="w-5 h-5" /> Save Changes</>}
            </button>
        </div>
    )
}
