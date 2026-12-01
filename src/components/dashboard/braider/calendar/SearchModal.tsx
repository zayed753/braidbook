'use client'

import { X, User } from 'lucide-react'
import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import type { CalendarAppointment } from './types'

interface SearchClient {
    id: string
    name: string
    email?: string | null
}

interface SearchModalProps {
    isOpen: boolean
    onClose: () => void
    clients?: SearchClient[]
    upcomingAppointments?: CalendarAppointment[]
}

export default function SearchModal({
    isOpen,
    onClose,
    clients = [],
    upcomingAppointments = [],
}: SearchModalProps) {
    const [searchQuery, setSearchQuery] = useState('')

    const filteredClients = useMemo(() => {
        const query = searchQuery.trim().toLowerCase()
        if (!query) return clients.slice(0, 6)

        return clients.filter((client) => (
            client.name.toLowerCase().includes(query)
            || client.email?.toLowerCase().includes(query)
            || client.id.toLowerCase().includes(query)
        )).slice(0, 6)
    }, [clients, searchQuery])

    const filteredAppointments = useMemo(() => {
        const query = searchQuery.trim().toLowerCase()
        const upcoming = upcomingAppointments
            .filter((appointment) => new Date(appointment.startTime) >= new Date())
            .sort((left, right) => new Date(left.startTime).getTime() - new Date(right.startTime).getTime())

        if (!query) return upcoming.slice(0, 6)

        return upcoming.filter((appointment) => (
            appointment.clientName.toLowerCase().includes(query)
            || appointment.serviceName.toLowerCase().includes(query)
            || appointment.id.toLowerCase().includes(query)
        )).slice(0, 6)
    }, [searchQuery, upcomingAppointments])

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose}>
            <div className="fixed inset-x-0 top-0 z-50 flex justify-center pt-16" onClick={(event) => event.stopPropagation()}>
                <div className="relative mx-4 w-full max-w-4xl rounded-2xl border border-white/10 bg-[#141415] text-white shadow-2xl">
                    <button
                        onClick={onClose}
                        className="absolute right-6 top-4 w-8 h-8 rounded-full hover:bg-white/8 flex items-center justify-center transition-colors"
                    >
                        <X className="w-5 h-5 text-white/50" />
                    </button>

                    <div className="p-8">
                        <h1 className="text-3xl font-light text-white mb-2">
                            What are you looking for?
                        </h1>

                        <div className="border-b border-white/10 pb-4 mb-8">
                            <input
                                type="text"
                                placeholder="Search by client name, mobile, email or booking reference"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-transparent text-sm text-white/65 outline-none placeholder:text-white/35"
                                autoFocus
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <h3 className="text-sm font-bold text-white mb-4">
                                    Upcoming appointments
                                </h3>
                                {filteredAppointments.length > 0 ? (
                                    <div className="space-y-3">
                                        {filteredAppointments.map((appointment) => (
                                            <div key={appointment.id} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                                                <p className="text-sm font-medium text-white">{appointment.clientName}</p>
                                                <p className="mt-1 text-sm text-white/55">
                                                    {format(new Date(appointment.startTime), 'EEE d MMM, h:mm a')} · {appointment.serviceName}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-white/40">None found</p>
                                )}
                            </div>

                            <div>
                                <h3 className="text-sm font-bold text-white mb-4">
                                    Clients (recently added)
                                </h3>
                                {filteredClients.length > 0 ? (
                                    <div className="space-y-4">
                                        {filteredClients.map((client) => (
                                            <button
                                                key={client.id}
                                                className="flex items-center gap-4 w-full hover:bg-white/6 p-2 rounded-lg transition-colors"
                                            >
                                                <div className="w-12 h-12 bg-white/8 rounded-full flex items-center justify-center">
                                                    <User className="w-6 h-6 text-white/40" />
                                                </div>
                                                <div className="text-left">
                                                    <p className="text-sm font-medium text-white">{client.name}</p>
                                                    <p className="text-sm text-white/55">{client.email || 'No email on file'}</p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-white/40">No clients yet</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
