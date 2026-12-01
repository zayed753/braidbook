'use client'

import { formatUsd } from '@/lib/currency'

import { useMemo, useState, useTransition } from 'react'
import { Calendar, Clock3, Search, UserRoundPlus, X } from 'lucide-react'
import { createAppointment } from '@/lib/actions/dashboard-actions'
import type { CalendarClient, CalendarService, CalendarAppointment } from '../calendar/types'

interface AppointmentDrawerProps {
    isOpen: boolean
    mode: 'appointment' | 'group' | 'view'
    braiderId: string
    depositPercentage: number
    initialDate: Date
    initialTime: string
    services: CalendarService[]
    clients: CalendarClient[]
    existingAppointment?: CalendarAppointment | null
    demoMode?: boolean
    onClose: () => void
    onSuccess?: () => void
}

function formatDateInput(date: Date) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export default function AppointmentDrawer({
    isOpen,
    mode,
    braiderId,
    depositPercentage,
    initialDate,
    initialTime,
    services,
    clients,
    existingAppointment = null,
    demoMode = false,
    onClose,
    onSuccess,
}: AppointmentDrawerProps) {
    const [serviceQuery, setServiceQuery] = useState('')
    const [clientQuery, setClientQuery] = useState('')
    const [selectedServiceId, setSelectedServiceId] = useState<string | null>(services[0]?.id ?? null)
    const [selectedClientId, setSelectedClientId] = useState<string | null>(null)
    const [appointmentDate, setAppointmentDate] = useState(formatDateInput(initialDate))
    const [appointmentTime, setAppointmentTime] = useState(initialTime)
    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    const filteredServices = useMemo(() => services.filter((service) => (
        service.name.toLowerCase().includes(serviceQuery.toLowerCase())
        || service.category?.toLowerCase().includes(serviceQuery.toLowerCase())
    )), [serviceQuery, services])

    const filteredClients = useMemo(() => clients.filter((client) => (
        client.name.toLowerCase().includes(clientQuery.toLowerCase())
        || client.email.toLowerCase().includes(clientQuery.toLowerCase())
    )), [clientQuery, clients])

    const selectedService = services.find((service) => service.id === selectedServiceId) ?? null
    const selectedClient = clients.find((client) => client.id === selectedClientId) ?? null

    if (!isOpen) return null

    if (mode === 'view' && existingAppointment) {
        const start = new Date(existingAppointment.startTime)
        const end = new Date(existingAppointment.endTime)

        return (
            <>
                <button type="button" className="fixed inset-0 z-40 bg-black/45" onClick={onClose} aria-label="Close appointment drawer" />
                <aside className="fixed right-0 top-0 z-50 flex h-screen w-full max-w-[520px] flex-col border-l border-white/10 bg-[#0f0f10] p-8 text-white shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-semibold tracking-tight">Appointment details</h2>
                            <p className="mt-2 text-sm text-white/55">{existingAppointment.clientName}</p>
                        </div>
                        <button type="button" onClick={onClose} className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white">
                            <X className="h-6 w-6" />
                        </button>
                    </div>
                    <div className="mt-8 space-y-5 text-[15px]">
                        <div>
                            <div className="text-white/50">Service</div>
                            <div className="mt-1 font-medium">{existingAppointment.serviceName}</div>
                        </div>
                        <div>
                            <div className="text-white/50">When</div>
                            <div className="mt-1 font-medium">
                                {start.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                                {' – '}
                                {end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                            </div>
                        </div>
                        <div>
                            <div className="text-white/50">Status</div>
                            <div className="mt-1 font-medium capitalize">{existingAppointment.status}</div>
                        </div>
                        <div>
                            <div className="text-white/50">Total</div>
                            <div className="mt-1 font-medium">{formatUsd(existingAppointment.totalPrice, { decimals: 0 })}</div>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="mt-auto rounded-full bg-white px-6 py-3 text-sm font-semibold text-black"
                    >
                        Close
                    </button>
                </aside>
            </>
        )
    }

    const handleSubmit = () => {
        if (!selectedService) {
            setError('Select a service first.')
            return
        }

        setError(null)
        startTransition(async () => {
            const startDateTime = new Date(`${appointmentDate}T${appointmentTime}:00`)
            const endDateTime = new Date(startDateTime.getTime() + selectedService.duration * 60000)
            const formData = new FormData()
            formData.set('braider_id', braiderId)
            formData.set('service_id', selectedService.id)
            formData.set('start_time', startDateTime.toISOString())
            formData.set('end_time', endDateTime.toISOString())
            formData.set('total_price', String(selectedService.price))
            formData.set('deposit_amount', String((selectedService.price * depositPercentage) / 100))
            formData.set('status', 'confirmed')
            formData.set('notes', mode === 'group' ? 'Group appointment' : '')

            if (selectedClient) {
                formData.set('client_id', selectedClient.isRegistered ? selectedClient.id : '')
                formData.set('client_name', selectedClient.name)
                formData.set('client_email', selectedClient.email)
                formData.set('client_phone', selectedClient.phone || '')
            }

            if (demoMode) {
                onSuccess?.()
                onClose()
                return
            }

            const result = await createAppointment(formData)
            if (!result.success) {
                setError(result.error || 'Unable to create appointment.')
                return
            }

            onSuccess?.()
            onClose()
        })
    }

    return (
        <>
            <button type="button" className="fixed inset-0 z-40 bg-black/45" onClick={onClose} aria-label="Close appointment drawer" />
            <aside className="fixed right-0 top-0 z-50 flex h-screen w-full max-w-[720px] overflow-hidden border-l border-white/10 bg-[#0f0f10] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
                <div className="w-[180px] shrink-0 border-r border-white/10 bg-[#111112] p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#312c77] text-[#a79cff]">
                        <UserRoundPlus className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">Add client</h3>
                    <p className="mt-2 text-sm leading-6 text-white/60">Or leave empty for walk-ins</p>

                    <div className="mt-8">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                            <input
                                type="text"
                                value={clientQuery}
                                onChange={(event) => setClientQuery(event.target.value)}
                                placeholder="Search clients"
                                className="w-full rounded-xl border border-white/10 bg-[#181818] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#6f5cff]"
                            />
                        </div>
                        <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
                            <button
                                type="button"
                                onClick={() => setSelectedClientId(null)}
                                className={`w-full rounded-xl border px-3 py-3 text-left transition-colors ${selectedClientId === null ? 'border-[#6f5cff] bg-[#201d39]' : 'border-white/10 bg-white/5 hover:bg-white/8'}`}
                            >
                                <div className="text-sm font-medium">Walk-in client</div>
                                <div className="mt-1 text-xs text-white/55">No saved client attached</div>
                            </button>
                            {filteredClients.map((client) => (
                                <button
                                    key={client.id}
                                    type="button"
                                    onClick={() => setSelectedClientId(client.id)}
                                    className={`w-full rounded-xl border px-3 py-3 text-left transition-colors ${selectedClientId === client.id ? 'border-[#6f5cff] bg-[#201d39]' : 'border-white/10 bg-white/5 hover:bg-white/8'}`}
                                >
                                    <div className="text-sm font-medium">{client.name}</div>
                                    <div className="mt-1 text-xs text-white/55">{client.email}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="min-w-0 flex-1 overflow-y-auto p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                            <h2 className="text-2xl font-semibold tracking-tight">Select a service</h2>
                            <p className="mt-2 text-sm text-white/55">{mode === 'group' ? 'Create a group appointment from your service catalog' : 'Create an appointment from your live services'}</p>
                        </div>
                        <button type="button" onClick={onClose} className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white">
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    <div className="mt-8 grid gap-4 md:grid-cols-2">
                        <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#181818] px-4 py-4 text-white/80">
                            <Calendar className="h-5 w-5 text-white/45" />
                            <input type="date" value={appointmentDate} onChange={(event) => setAppointmentDate(event.target.value)} className="w-full bg-transparent outline-none" />
                        </label>
                        <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#181818] px-4 py-4 text-white/80">
                            <Clock3 className="h-5 w-5 text-white/45" />
                            <input type="time" value={appointmentTime} onChange={(event) => setAppointmentTime(event.target.value)} className="w-full bg-transparent outline-none" />
                        </label>
                    </div>

                    <div className="relative mt-6">
                        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/35" />
                        <input
                            type="text"
                            value={serviceQuery}
                            onChange={(event) => setServiceQuery(event.target.value)}
                            placeholder="Search by service name"
                            className="w-full rounded-xl border border-[#6f5cff] bg-[#181818] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#8a76ff]"
                        />
                    </div>

                    <div className="mt-6 flex items-center gap-2 text-lg font-semibold">
                        <span>Services</span>
                        <span className="rounded-full bg-white/8 px-2.5 py-0.5 text-sm text-white/65">{filteredServices.length}</span>
                    </div>

                    <div className="mt-4 space-y-3">
                        {filteredServices.map((service) => (
                            <button
                                key={service.id}
                                type="button"
                                onClick={() => setSelectedServiceId(service.id)}
                                className={`flex w-full items-start justify-between gap-3 rounded-xl border-l-4 px-4 py-4 text-left transition-colors ${selectedServiceId === service.id ? 'border-[#5fd2ff] bg-[#181818]' : 'border-[#5fd2ff]/75 bg-transparent hover:bg-white/4'}`}
                            >
                                <div className="min-w-0">
                                    <div className="truncate text-base font-medium">{service.name}</div>
                                    <div className="mt-1 text-sm text-white/60">{Math.floor(service.duration / 60) > 0 ? `${Math.floor(service.duration / 60)}h ` : ''}{service.duration % 60 > 0 ? `${service.duration % 60}min` : ''}</div>
                                </div>
                                <div className="shrink-0 text-base font-medium text-white/90">{formatUsd(service.price)}</div>
                            </button>
                        ))}
                    </div>

                    {error && <p className="mt-5 text-sm text-red-400">{error}</p>}

                    <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
                        <div className="text-sm text-white/60">
                            {selectedService ? `${selectedService.name} for ${formatUsd(selectedService.price)}` : 'Select a service to continue'}
                        </div>
                        <button
                            type="button"
                            disabled={isPending || !selectedService}
                            onClick={handleSubmit}
                            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-white/90 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/50"
                        >
                            {isPending ? 'Creating...' : mode === 'group' ? 'Create group appointment' : 'Create appointment'}
                        </button>
                    </div>
                </div>
            </aside>
        </>
    )
}