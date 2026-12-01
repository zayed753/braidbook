'use client'

import { useMemo, useState } from 'react'
import { formatUsd } from '@/lib/currency'
import { ChevronDown, ChevronLeft, Filter, Gift, Search, ShoppingBag, Ticket, WalletCards } from 'lucide-react'
import type { SalesDrawerSection } from '../drawers/SalesDrawer'
import type { SalesAppointment, SalesData } from './sales-types'

interface SalesPageProps {
    activeSection: SalesDrawerSection
    initialData: SalesData
    braiderId: string
    staffName: string
}

function getServiceName(service: SalesAppointment['service']) {
    if (Array.isArray(service)) return service[0]?.name || 'Service'
    return service?.name || 'Service'
}

export default function SalesPage({ activeSection, initialData, staffName }: SalesPageProps) {
    const [searchQuery, setSearchQuery] = useState('')
    const [salesTab, setSalesTab] = useState<'sales' | 'drafts'>('sales')

    const appointments = useMemo(() => initialData.appointments || [], [initialData.appointments])
    const completedAppointments = useMemo(() => appointments.filter((appointment) => appointment.status === 'completed'), [appointments])
    const filteredAppointments = useMemo(() => appointments.filter((appointment) => {
        const clientName = appointment.client_name || ''
        const serviceName = getServiceName(appointment.service)
        return clientName.toLowerCase().includes(searchQuery.toLowerCase())
            || serviceName.toLowerCase().includes(searchQuery.toLowerCase())
            || appointment.id.toLowerCase().includes(searchQuery.toLowerCase())
    }), [appointments, searchQuery])
    const filteredCompleted = useMemo(() => completedAppointments.filter((appointment) => {
        const clientName = appointment.client_name || ''
        const serviceName = getServiceName(appointment.service)
        return clientName.toLowerCase().includes(searchQuery.toLowerCase())
            || serviceName.toLowerCase().includes(searchQuery.toLowerCase())
            || appointment.id.toLowerCase().includes(searchQuery.toLowerCase())
    }), [completedAppointments, searchQuery])
    const paymentsByMethod = useMemo(() => initialData.payments.reduce<Record<string, number>>((accumulator, payment) => {
        const key = payment.payment_method || 'other'
        accumulator[key] = (accumulator[key] || 0) + Number(payment.amount || 0)
        return accumulator
    }, {}), [initialData.payments])
    const todayLabel = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

    const renderHeader = (title: string, subtitle: string, rightSlot?: React.ReactNode) => (
        <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-6">
                <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white/70 transition-colors hover:bg-white/5">
                    <ChevronLeft className="h-5 w-5" />
                </button>
                <div>
                    <h1 className="text-5xl font-semibold tracking-tight">{title}</h1>
                    <p className="mt-3 text-lg text-white/60">{subtitle}</p>
                </div>
            </div>
            {rightSlot}
        </div>
    )

    const renderSearchRow = (placeholder: string, rightSlot?: React.ReactNode) => (
        <div className="mt-8 rounded-[28px] border border-white/10 bg-[#151515] p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative min-w-70">
                        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/35" />
                        <input type="text" placeholder={placeholder} value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="w-full rounded-full border border-white/10 bg-[#101010] py-3 pl-12 pr-4 text-white outline-none placeholder:text-white/35" />
                    </div>
                    <button type="button" className="rounded-full border border-white/10 bg-[#171717] px-5 py-3 text-lg text-white transition-colors hover:bg-white/5">Today</button>
                    <button type="button" className="rounded-full border border-white/10 bg-[#171717] px-5 py-3 text-lg text-white transition-colors hover:bg-white/5"><Filter className="mr-2 inline h-4 w-4" />Filters</button>
                </div>
                {rightSlot}
            </div>
        </div>
    )

    if (activeSection === 'daily') {
        const transactionRows = [
            { label: 'Services', salesQty: initialData.completedCount, refundQty: 0, grossTotal: initialData.totalRevenue },
            { label: 'Service add-ons', salesQty: 0, refundQty: 0, grossTotal: 0 },
            { label: 'Products', salesQty: 0, refundQty: 0, grossTotal: 0 },
            { label: 'Shipping', salesQty: 0, refundQty: 0, grossTotal: 0 },
            { label: 'Gift cards', salesQty: 0, refundQty: 0, grossTotal: 0 },
            { label: 'Memberships', salesQty: 0, refundQty: 0, grossTotal: 0 },
            { label: 'Late cancellation fees', salesQty: 0, refundQty: 0, grossTotal: 0 },
            { label: 'No-show fees', salesQty: 0, refundQty: 0, grossTotal: 0 },
            { label: 'Refund amount', salesQty: 0, refundQty: 0, grossTotal: 0 },
        ]

        return (
            <div className="flex-1 overflow-y-auto bg-[#111112] p-8 text-white">
                {renderHeader('Daily sales', 'View, filter and export the transactions and cash movement for the day.', <div className="flex items-center gap-3"><button type="button" className="rounded-full border border-white/10 bg-[#171717] px-6 py-3 text-lg text-white">Export <ChevronDown className="ml-2 inline h-4 w-4" /></button><button type="button" className="rounded-full bg-white px-6 py-3 text-lg font-medium text-black">Add new</button></div>)}
                <div className="mt-8 rounded-[28px] border border-white/10 bg-[#151515] p-4">
                    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#171717] px-4 py-3 text-lg text-white w-fit">
                        <ChevronLeft className="h-4 w-4" />
                        <span className="border-r border-white/10 pr-3">Today</span>
                        <span>{todayLabel}</span>
                    </div>
                </div>
                <div className="mt-6 grid gap-6 xl:grid-cols-2">
                    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#151515]">
                        <div className="border-b border-white/10 px-6 py-5 text-3xl font-semibold">Transaction summary</div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left text-base text-white/75">
                                <thead className="text-white/55"><tr><th className="px-6 py-4 font-medium">Item type</th><th className="px-6 py-4 font-medium">Sales qty</th><th className="px-6 py-4 font-medium">Refund qty</th><th className="px-6 py-4 font-medium text-right">Gross total</th></tr></thead>
                                <tbody>
                                    {transactionRows.map((row) => (
                                        <tr key={row.label} className="border-t border-white/10"><td className="px-6 py-4">{row.label}</td><td className="px-6 py-4">{row.salesQty}</td><td className="px-6 py-4">{row.refundQty}</td><td className="px-6 py-4 text-right">{formatUsd(row.grossTotal)}</td></tr>
                                    ))}
                                    <tr className="border-t border-white/10 font-semibold text-white"><td className="px-6 py-4">Total Sales</td><td className="px-6 py-4">{initialData.completedCount}</td><td className="px-6 py-4">0</td><td className="px-6 py-4 text-right">{formatUsd(initialData.totalRevenue)}</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#151515]">
                        <div className="border-b border-white/10 px-6 py-5 text-3xl font-semibold">Cash movement summary</div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left text-base text-white/75">
                                <thead className="text-white/55"><tr><th className="px-6 py-4 font-medium">Payment type</th><th className="px-6 py-4 font-medium text-right">Payments collected</th><th className="px-6 py-4 font-medium text-right">Refunds paid</th></tr></thead>
                                <tbody>
                                    {[{ label: 'Cash', amount: paymentsByMethod.cash || 0 }, { label: 'Other', amount: paymentsByMethod.other || paymentsByMethod.transfer || 0 }, { label: 'Gift card redemptions', amount: 0 }].map((row) => (
                                        <tr key={row.label} className="border-t border-white/10"><td className="px-6 py-4">{row.label}</td><td className="px-6 py-4 text-right">{formatUsd(row.amount)}</td><td className="px-6 py-4 text-right">{formatUsd(0)}</td></tr>
                                    ))}
                                    <tr className="border-t border-white/10 font-semibold text-white"><td className="px-6 py-4">Payments collected</td><td className="px-6 py-4 text-right">{formatUsd(initialData.totalRevenue)}</td><td className="px-6 py-4 text-right">{formatUsd(0)}</td></tr>
                                    <tr className="border-t border-white/10 font-semibold text-white"><td className="px-6 py-4">Of which tips</td><td className="px-6 py-4 text-right">{formatUsd(0)}</td><td className="px-6 py-4 text-right">{formatUsd(0)}</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (activeSection === 'appointments') {
        return (
            <div className="flex-1 overflow-y-auto bg-[#111112] p-8 text-white">
                {renderHeader('Appointments', 'View, filter and export appointments booked by your clients.', <button type="button" className="rounded-full border border-white/10 bg-[#171717] px-6 py-3 text-lg text-white">Export <ChevronDown className="ml-2 inline h-4 w-4" /></button>)}
                {renderSearchRow('Search by Reference or Client', <button type="button" className="rounded-full border border-white/10 bg-[#171717] px-5 py-3 text-lg text-white">Scheduled Date (newest first) <ChevronDown className="ml-2 inline h-4 w-4" /></button>)}
                <div className="mt-8 overflow-hidden rounded-[28px] border border-white/10 bg-[#151515]">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left text-base text-white/80">
                            <thead className="border-b border-white/10 text-white/55"><tr><th className="px-4 py-4 font-medium">Ref#</th><th className="px-4 py-4 font-medium">Service</th><th className="px-4 py-4 font-medium">Created by</th><th className="px-4 py-4 font-medium">Created Date</th><th className="px-4 py-4 font-medium">Scheduled Date</th><th className="px-4 py-4 font-medium">Duration</th><th className="px-4 py-4 font-medium">Team member</th><th className="px-4 py-4 font-medium text-right">Price</th><th className="px-4 py-4 font-medium">Status</th></tr></thead>
                            <tbody>
                                {filteredAppointments.map((appointment) => (
                                    <tr key={appointment.id} className="border-t border-white/10"><td className="px-4 py-4 text-[#8a76ff]">#{appointment.id.slice(0, 8).toUpperCase()}</td><td className="px-4 py-4">{getServiceName(appointment.service)}</td><td className="px-4 py-4">{appointment.client_name || 'Client'}</td><td className="px-4 py-4">{new Date(appointment.start_time).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td><td className="px-4 py-4">{new Date(appointment.start_time).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td><td className="px-4 py-4">-</td><td className="px-4 py-4">{staffName}</td><td className="px-4 py-4 text-right">{formatUsd(appointment.total_price)}</td><td className="px-4 py-4"><span className="rounded-full bg-[#173a72] px-3 py-1 text-sm text-[#7eb7ff]">{appointment.status === 'completed' ? 'Completed' : 'Booked'}</span></td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="px-6 py-5 text-center text-white/60">Showing {filteredAppointments.length} of {appointments.length} results</div>
                </div>
            </div>
        )
    }

    if (activeSection === 'sales') {
        return (
            <div className="flex-1 overflow-y-auto bg-[#111112] p-8 text-white">
                {renderHeader('Sales', 'View, filter and export the history of your sales. Learn more', <div className="flex items-center gap-3"><button type="button" className="rounded-full border border-white/10 bg-[#171717] px-6 py-3 text-lg text-white">Options <ChevronDown className="ml-2 inline h-4 w-4" /></button><button type="button" className="rounded-full bg-white px-6 py-3 text-lg font-medium text-black">Add new</button></div>)}
                <div className="mt-8 flex items-center gap-3"><button type="button" onClick={() => setSalesTab('sales')} className={`rounded-full px-6 py-3 text-lg font-medium ${salesTab === 'sales' ? 'bg-white text-black' : 'text-white/70 hover:bg-white/5'}`}>Sales</button><button type="button" onClick={() => setSalesTab('drafts')} className={`rounded-full px-6 py-3 text-lg font-medium ${salesTab === 'drafts' ? 'bg-white text-black' : 'text-white/70 hover:bg-white/5'}`}>Drafts</button></div>
                {renderSearchRow('Search by Sale or Client', <button type="button" className="rounded-full border border-white/10 bg-[#171717] px-5 py-3 text-lg text-white">Sort by <ChevronDown className="ml-2 inline h-4 w-4" /></button>)}
                <div className="mt-8 flex min-h-105 flex-col items-center justify-center rounded-[30px] border border-white/10 bg-[#121212] text-center">
                    {salesTab === 'sales' && filteredCompleted.length > 0 ? (
                        <div className="w-full max-w-5xl space-y-4 px-8 py-10 text-left">
                            {filteredCompleted.map((appointment) => (
                                <div key={appointment.id} className="flex items-center justify-between rounded-3xl border border-white/10 bg-[#151515] px-6 py-5"><div><div className="text-2xl font-medium">{appointment.client_name || 'Walk-in client'}</div><div className="mt-2 text-white/55">{getServiceName(appointment.service)} · {new Date(appointment.start_time).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div></div><div className="text-2xl font-semibold">{formatUsd(appointment.total_price)}</div></div>
                            ))}
                        </div>
                    ) : (
                        <><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5"><ShoppingBag className="h-8 w-8 text-[#8a76ff]" /></div><div className="mt-8 text-4xl font-semibold">No sales yet</div><button type="button" className="mt-8 rounded-full border border-white/10 px-8 py-3 text-lg text-white/80 transition-colors hover:bg-white/5">Create new sale</button></>
                    )}
                </div>
            </div>
        )
    }

    if (activeSection === 'payments') {
        return (
            <div className="flex-1 overflow-y-auto bg-[#111112] p-8 text-white">
                {renderHeader('Payment transactions', 'View, filter and export the history of your payments.', <button type="button" className="rounded-full border border-white/10 bg-[#171717] px-6 py-3 text-lg text-white">Options <ChevronDown className="ml-2 inline h-4 w-4" /></button>)}
                {renderSearchRow('Search by Sale or Client')}
                <div className="mt-8 flex min-h-105 flex-col items-center justify-center rounded-[30px] border border-white/10 bg-[#121212] text-center">
                    {initialData.payments.length > 0 ? (
                        <div className="w-full max-w-5xl space-y-4 px-8 py-10 text-left">
                            {initialData.payments.map((payment, index) => (
                                <div key={`${payment.created_at || 'payment'}-${index}`} className="flex items-center justify-between rounded-3xl border border-white/10 bg-[#151515] px-6 py-5"><div><div className="text-2xl font-medium capitalize">{payment.payment_method || 'Other'} payment</div><div className="mt-2 text-white/55">{payment.created_at ? new Date(payment.created_at).toLocaleString('en-GB') : 'No timestamp'}</div></div><div className="text-2xl font-semibold">{formatUsd(payment.amount || 0)}</div></div>
                            ))}
                        </div>
                    ) : (
                        <><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5"><WalletCards className="h-8 w-8 text-[#8a76ff]" /></div><div className="mt-8 text-4xl font-semibold">No results found</div><p className="mt-3 max-w-xl text-lg text-white/60">Try adjusting your search and filters.</p></>
                    )}
                </div>
            </div>
        )
    }

    if (activeSection === 'giftcards') {
        return (
            <div className="flex-1 overflow-y-auto bg-[#111112] p-8 text-white">
                {renderHeader('Gift cards sold', 'View, filter and export gift cards purchased by your clients. Learn more', <button type="button" className="rounded-full border border-white/10 bg-[#171717] px-6 py-3 text-lg text-white">Options <ChevronDown className="ml-2 inline h-4 w-4" /></button>)}
                <div className="mt-8 flex min-h-105 flex-col items-center justify-center rounded-[30px] border border-white/10 bg-[#121212] text-center"><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5"><Gift className="h-8 w-8 text-[#8a76ff]" /></div><div className="mt-8 text-4xl font-semibold">No results found</div><p className="mt-3 max-w-xl text-lg text-white/60">Try adjusting your search and filters.</p></div>
            </div>
        )
    }

    return (
        <div className="flex-1 overflow-y-auto bg-[#111112] p-8 text-white">
            {renderHeader('Memberships sold', 'View and filter memberships purchased by your clients. Learn more', <button type="button" className="rounded-full border border-white/10 bg-[#171717] px-6 py-3 text-lg text-white">Options <ChevronDown className="ml-2 inline h-4 w-4" /></button>)}
            <div className="mt-8 flex min-h-105 flex-col items-center justify-center rounded-[30px] border border-white/10 bg-[#121212] text-center"><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5"><Ticket className="h-8 w-8 text-[#8a76ff]" /></div><div className="mt-8 text-4xl font-semibold">No memberships created yet</div><p className="mt-3 max-w-xl text-lg text-white/60">Add memberships in minutes and start selling them online and via your store.</p><button type="button" className="mt-8 rounded-full border border-white/10 px-8 py-3 text-lg text-white/80 transition-colors hover:bg-white/5">Set up now</button></div>
        </div>
    )
}
