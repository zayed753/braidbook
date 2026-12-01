'use client'

import { formatUsd } from '@/lib/currency'

import { useMemo, useState, useTransition } from 'react'
import { CalendarClock, CreditCard, Gift, Package2, ReceiptText, Search, ShoppingCart, UserRoundPlus, Wallet, X } from 'lucide-react'
import { recordPayment } from '@/lib/actions/dashboard-actions'
import type { CalendarAppointment, CalendarClient, CalendarService } from '../calendar/types'

interface QuickPaymentDrawerProps {
    isOpen: boolean
    services: CalendarService[]
    clients: CalendarClient[]
    appointments: CalendarAppointment[]
    demoMode?: boolean
    onClose: () => void
    onSuccess?: () => void
}

interface CartItem {
    id: string
    kind: 'service' | 'appointment'
    label: string
    amount: number
    appointmentId?: string | null
}

const categoryTiles = [
    { id: 'appointments', label: 'Appointments', icon: CalendarClock },
    { id: 'services', label: 'Services', icon: ReceiptText },
    { id: 'products', label: 'Products', icon: Package2 },
    { id: 'memberships', label: 'Memberships', icon: Wallet },
    { id: 'giftcards', label: 'Gift cards', icon: Gift },
] as const

export default function QuickPaymentDrawer({ isOpen, services, clients, appointments, demoMode = false, onClose, onSuccess }: QuickPaymentDrawerProps) {
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedClientId, setSelectedClientId] = useState<string | null>(null)
    const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash' | 'transfer' | 'other'>('cash')
    const [cart, setCart] = useState<CartItem[]>([])
    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    const filteredServices = useMemo(() => services.filter((service) => service.name.toLowerCase().includes(searchQuery.toLowerCase())), [searchQuery, services])
    const outstandingAppointments = useMemo(() => appointments.filter((appointment) => appointment.status !== 'completed' && appointment.status !== 'cancelled'), [appointments])
    const filteredAppointments = useMemo(() => outstandingAppointments.filter((appointment) => (
        appointment.clientName.toLowerCase().includes(searchQuery.toLowerCase())
        || appointment.serviceName.toLowerCase().includes(searchQuery.toLowerCase())
    )).slice(0, 6), [outstandingAppointments, searchQuery])

    const total = cart.reduce((sum, item) => sum + item.amount, 0)

    if (!isOpen) return null

    const selectedClient = clients.find((client) => client.id === selectedClientId) ?? null

    const addCartItem = (item: CartItem) => {
        setCart((current) => [...current, item])
    }

    const handleCheckout = () => {
        if (cart.length === 0) {
            setError('Add at least one item to the cart.')
            return
        }

        setError(null)
        startTransition(async () => {
            const formData = new FormData()
            formData.set('amount', String(total))
            formData.set('payment_type', 'full_payment')
            formData.set('payment_method', paymentMethod)
            formData.set('notes', cart.map((item) => item.label).join(', '))

            if (selectedClient) {
                formData.set('client_id', selectedClient.isRegistered ? selectedClient.id : '')
            }

            if (cart.length === 1 && cart[0]?.appointmentId) {
                formData.set('appointment_id', cart[0].appointmentId)
            }

            if (!demoMode) {
                const result = await recordPayment(formData)
                if (!result.success) {
                    setError(result.error || 'Unable to record payment.')
                    return
                }
            }

            setCart([])
            onSuccess?.()
            onClose()
        })
    }

    return (
        <>
            <button type="button" className="fixed inset-0 z-40 bg-black/50" onClick={onClose} aria-label="Close quick payment drawer" />
            <aside className="fixed right-0 top-14 bottom-0 z-50 flex w-full max-w-240 overflow-hidden border-l border-white/10 bg-[#0f0f10] text-white shadow-[-24px_0_60px_rgba(0,0,0,0.45)]">
                <div className="min-w-0 flex-1 overflow-y-auto border-r border-white/10 p-8">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-sm text-white/45">Cart &gt; Tip &gt; Payment</p>
                            <h2 className="mt-4 text-5xl font-semibold tracking-tight">Add to cart</h2>
                        </div>
                        <button type="button" onClick={onClose} className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white">
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    <div className="relative mt-8">
                        <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-white/35" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search"
                            className="w-full rounded-2xl border border-white/10 bg-[#1a1a1a] py-4 pl-14 pr-4 text-lg outline-none placeholder:text-white/35 focus:border-[#6f5cff]"
                        />
                    </div>

                    <div className="mt-8 grid grid-cols-2 gap-3 xl:grid-cols-3">
                        {categoryTiles.map((tile) => (
                            <div key={tile.id} className="rounded-2xl border border-white/10 bg-[#1b1b1b] px-4 py-5">
                                <tile.icon className="h-7 w-7 text-white/65" />
                                <div className="mt-4 text-xl font-medium leading-7">{tile.label}</div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-10 flex items-center justify-between">
                        <h3 className="text-3xl font-medium">Quick sale</h3>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-2">
                        {filteredServices.map((service) => (
                            <button
                                key={service.id}
                                type="button"
                                onClick={() => addCartItem({ id: service.id, kind: 'service', label: service.name, amount: service.price })}
                                className="rounded-2xl border border-white/10 border-l-[5px] border-l-[#69d0ff] bg-[#1b1b1b] p-5 text-left transition-colors hover:bg-[#202020]"
                            >
                                <div className="text-3xl font-medium">{service.name}</div>
                                <div className="mt-2 text-xl text-white/70">{formatUsd(service.price)}</div>
                            </button>
                        ))}
                    </div>

                    {filteredAppointments.length > 0 && (
                        <>
                            <h3 className="mt-10 text-3xl font-medium">Open appointments</h3>
                            <div className="mt-5 grid gap-3">
                                {filteredAppointments.map((appointment) => (
                                    <button
                                        key={appointment.id}
                                        type="button"
                                        onClick={() => addCartItem({ id: appointment.id, kind: 'appointment', label: `${appointment.clientName} - ${appointment.serviceName}`, amount: appointment.totalPrice, appointmentId: appointment.id })}
                                        className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#171717] px-5 py-4 text-left hover:bg-[#202020]"
                                    >
                                        <div>
                                            <div className="text-xl font-medium">{appointment.clientName}</div>
                                            <div className="mt-1 text-sm text-white/55">{appointment.serviceName} · {new Date(appointment.startTime).toLocaleString()}</div>
                                        </div>
                                        <div className="text-xl font-medium">{formatUsd(appointment.totalPrice)}</div>
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                <div className="w-84 shrink-0 overflow-y-auto bg-[#101010] p-6 xl:w-96">
                    <button
                        type="button"
                        onClick={() => setSelectedClientId(null)}
                        className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-5 py-5 text-left"
                    >
                        <div>
                            <div className="text-2xl font-medium">Add client</div>
                            <div className="mt-1 text-base text-white/55">Leave empty for walk-ins</div>
                            {selectedClient && <div className="mt-3 text-sm text-[#a79cff]">Selected: {selectedClient.name}</div>}
                        </div>
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#312c77] text-[#a79cff]">
                            <UserRoundPlus className="h-6 w-6" />
                        </div>
                    </button>

                    <div className="mt-5 max-h-45 space-y-2 overflow-y-auto pr-1">
                        {clients.slice(0, 6).map((client) => (
                            <button
                                key={client.id}
                                type="button"
                                onClick={() => setSelectedClientId(client.id)}
                                className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${selectedClientId === client.id ? 'border-[#6f5cff] bg-[#201d39]' : 'border-white/10 bg-white/5 hover:bg-white/8'}`}
                            >
                                <div className="text-sm font-medium">{client.name}</div>
                                <div className="mt-1 text-xs text-white/55">{client.email}</div>
                            </button>
                        ))}
                    </div>

                    <div className="mt-8 flex min-h-85 flex-col justify-between rounded-2xl border border-white/10 bg-[#0d0d0d] p-6 text-center">
                        {cart.length === 0 ? (
                            <div className="my-auto">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5">
                                    <ShoppingCart className="h-8 w-8 text-[#8a76ff]" />
                                </div>
                                <h3 className="mt-8 text-3xl font-semibold">Your cart is empty</h3>
                                <p className="mt-4 text-lg leading-8 text-white/60">Tap an item to add to cart or add an existing client for smart recommendations</p>
                            </div>
                        ) : (
                            <div className="text-left">
                                <div className="space-y-3">
                                    {cart.map((item, index) => (
                                        <div key={`${item.id}-${index}`} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
                                            <div>
                                                <div className="font-medium">{item.label}</div>
                                                <div className="mt-1 text-xs uppercase tracking-wide text-white/45">{item.kind}</div>
                                            </div>
                                            <div className="font-medium">{formatUsd(item.amount)}</div>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-6 border-t border-white/10 pt-5">
                                    <label className="text-sm text-white/55">Payment method</label>
                                    <select
                                        value={paymentMethod}
                                        onChange={(event) => setPaymentMethod(event.target.value as 'card' | 'cash' | 'transfer' | 'other')}
                                        className="mt-2 w-full rounded-xl border border-white/10 bg-[#181818] px-4 py-3 text-white outline-none"
                                    >
                                        <option value="cash">Cash</option>
                                        <option value="card">Card</option>
                                        <option value="transfer">Transfer</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>
                        )}
                    </div>

                    {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

                    <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
                        <div>
                            <div className="text-sm uppercase tracking-[0.2em] text-white/45">Total</div>
                            <div className="mt-2 text-3xl font-semibold">{formatUsd(total)}</div>
                        </div>
                        <button
                            type="button"
                            disabled={isPending || cart.length === 0}
                            onClick={handleCheckout}
                            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-white/90 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/45"
                        >
                            <CreditCard className="h-4 w-4" />
                            {isPending ? 'Processing...' : 'Take payment'}
                        </button>
                    </div>
                </div>
            </aside>
        </>
    )
}