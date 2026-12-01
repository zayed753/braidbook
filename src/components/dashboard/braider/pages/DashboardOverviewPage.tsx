'use client'

import { BarChart3, TrendingUp } from 'lucide-react'
import { formatUsd } from '@/lib/currency'

interface ChartPoint {
    dateKey: string
    dayLabel: string
    sales: number
    appointments: number
}

interface UpcomingPoint {
    dateKey: string
    dayLabel: string
    confirmed: number
    cancelled: number
}

interface AppointmentListItem {
    id: string
    startTime: string
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show'
    serviceName: string
    duration: number
    clientName: string
    teamMemberName: string
    totalPrice: number
}

interface ServiceSummary {
    serviceName: string
    thisMonth: number
    lastMonth: number
}

interface TeamMemberSummary {
    name: string
    totalSales: number
    appointmentCount: number
}

export interface DashboardOverviewData {
    recentSales: ChartPoint[]
    recentSalesSummary: {
        totalRevenue: number
        appointmentCount: number
    }
    upcomingAppointments: UpcomingPoint[]
    upcomingAppointmentsSummary: {
        bookedCount: number
        confirmedCount: number
        cancelledCount: number
    }
    appointmentsActivity: AppointmentListItem[]
    todayNextAppointments: AppointmentListItem[]
    topServices: ServiceSummary[]
    topTeamMember: TeamMemberSummary | null
}

interface DashboardOverviewPageProps {
    data: DashboardOverviewData
}

function formatCurrency(value: number) {
    return formatUsd(value, { decimals: 0 })
}

function formatDateLine(date: string) {
    return new Date(date).toLocaleDateString('en-US', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function formatTime(date: string) {
    return new Date(date).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: false,
    })
}

function formatDuration(minutes: number) {
    if (!minutes) {
        return '0min'
    }

    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60

    if (hours === 0) {
        return `${remainingMinutes}min`
    }

    if (remainingMinutes === 0) {
        return `${hours}h`
    }

    return `${hours}h ${remainingMinutes}min`
}

function statusLabel(status: AppointmentListItem['status']) {
    switch (status) {
        case 'cancelled':
            return 'Canceled'
        case 'completed':
            return 'Completed'
        case 'confirmed':
            return 'Booked'
        case 'no_show':
            return 'No-show'
        case 'pending':
        default:
            return 'Booked'
    }
}

function statusClassName(status: AppointmentListItem['status']) {
    switch (status) {
        case 'cancelled':
            return 'bg-red-600/20 text-red-400 border border-red-500/30'
        case 'completed':
            return 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
        case 'no_show':
            return 'bg-amber-600/20 text-amber-400 border border-amber-500/30'
        case 'confirmed':
        case 'pending':
        default:
            return 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
    }
}

function LineChart({ data }: { data: ChartPoint[] }) {
    const width = 640
    const height = 240
    const padding = 30
    const maxValue = Math.max(1, ...data.flatMap((point) => [point.sales, point.appointments]))
    const xStep = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0

    const buildPath = (values: number[]) => values.map((value, index) => {
        const x = padding + index * xStep
        const y = height - padding - ((value / maxValue) * (height - padding * 2))
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
    }).join(' ')

    const salesPath = buildPath(data.map((point) => point.sales))
    const appointmentPath = buildPath(data.map((point) => point.appointments))

    return (
        <div className="mt-6">
            <svg viewBox={`0 0 ${width} ${height}`} className="h-64 w-full overflow-visible">
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                    const y = height - padding - ratio * (height - padding * 2)

                    return (
                        <g key={ratio}>
                            <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                            <text x={padding - 8} y={y + 4} textAnchor="end" fill="rgba(255,255,255,0.55)" fontSize="12">
                                {formatCurrency(maxValue * ratio)}
                            </text>
                        </g>
                    )
                })}

                {data.map((point, index) => {
                    const x = padding + index * xStep

                    return (
                        <g key={point.dateKey}>
                            <line x1={x} y1={padding} x2={x} y2={height - padding} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                            <text x={x} y={height - 8} textAnchor="end" fill="rgba(255,255,255,0.55)" fontSize="12" transform={`rotate(-45 ${x} ${height - 8})`}>
                                {point.dayLabel}
                            </text>
                        </g>
                    )
                })}

                <path d={salesPath} fill="none" stroke="#7c5cff" strokeWidth="3" />
                <path d={appointmentPath} fill="none" stroke="#00c58e" strokeWidth="3" />

                {data.map((point, index) => {
                    const x = padding + index * xStep
                    const salesY = height - padding - ((point.sales / maxValue) * (height - padding * 2))
                    const appointmentsY = height - padding - ((point.appointments / maxValue) * (height - padding * 2))

                    return (
                        <g key={`${point.dateKey}-dots`}>
                            <circle cx={x} cy={salesY} r="4" fill="#7c5cff" />
                            <circle cx={x} cy={appointmentsY} r="4" fill="#00c58e" />
                        </g>
                    )
                })}
            </svg>
        </div>
    )
}

function BarChart({ data }: { data: UpcomingPoint[] }) {
    const maxValue = Math.max(1, ...data.flatMap((point) => [point.confirmed, point.cancelled]))

    return (
        <div className="mt-6 grid h-64 grid-cols-7 gap-4 items-end">
            {data.map((point) => (
                <div key={point.dateKey} className="flex h-full flex-col justify-end gap-3">
                    <div className="flex h-full items-end justify-center gap-2">
                        <div
                            className="w-4 rounded-t-full bg-[#6d5efc]"
                            style={{ height: `${Math.max((point.confirmed / maxValue) * 100, point.confirmed > 0 ? 10 : 0)}%` }}
                        />
                        <div
                            className="w-4 rounded-t-full bg-[#e11d48]"
                            style={{ height: `${Math.max((point.cancelled / maxValue) * 100, point.cancelled > 0 ? 10 : 0)}%` }}
                        />
                    </div>
                    <div className="-rotate-45 text-center text-[11px] text-white/55 origin-center whitespace-nowrap">
                        {point.dayLabel}
                    </div>
                </div>
            ))}
        </div>
    )
}

function AppointmentList({ items, emptyMessage }: { items: AppointmentListItem[]; emptyMessage: string }) {
    if (items.length === 0) {
        return (
            <div className="flex min-h-70 items-center justify-center text-white/55">
                {emptyMessage}
            </div>
        )
    }

    return (
        <div className="max-h-90 overflow-y-auto">
            {items.map((item) => (
                <div key={item.id} className="grid grid-cols-[64px_1fr] gap-4 border-t border-white/10 px-6 py-5 first:border-t-0">
                    <div className="text-white/95">
                        <div className="text-3xl leading-none">{new Date(item.startTime).getDate()}</div>
                        <div className="text-xl text-white/75">{new Date(item.startTime).toLocaleDateString('en-US', { month: 'short' })}</div>
                    </div>

                    <div>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-white/75">
                            <span>{formatDateLine(item.startTime)} {formatTime(item.startTime)}</span>
                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusClassName(item.status)}`}>
                                {statusLabel(item.status)}
                            </span>
                        </div>
                        <div className="mt-2 text-[30px] leading-none font-semibold text-white">{item.serviceName}</div>
                        <div className="mt-2 text-sm text-white/70">
                            {item.clientName}, {formatDuration(item.duration)} with {item.teamMemberName.toLowerCase()}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default function DashboardOverviewPage({ data }: DashboardOverviewPageProps) {
    return (
        <div className="flex-1 overflow-auto bg-[#121212] text-white">
            <div className="grid grid-cols-1 gap-6 p-6 xl:grid-cols-2">
                <section className="rounded-2xl border border-white/12 bg-[#1a1a1a] p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-[2rem] font-semibold tracking-tight">Recent sales</h2>
                            <p className="text-lg text-white/55">Last 7 days</p>
                        </div>
                        <div className="text-2xl text-white/70">⋮</div>
                    </div>

                    <div className="mt-6 text-5xl font-semibold tracking-tight">{formatCurrency(data.recentSalesSummary.totalRevenue)}</div>
                    <div className="mt-8 space-y-1 text-xl text-white/80">
                        <p>Appointments <span className="font-semibold text-white">{data.recentSalesSummary.appointmentCount}</span></p>
                        <p>Appointments value <span className="font-semibold text-white">{formatCurrency(data.recentSalesSummary.totalRevenue)}</span></p>
                    </div>

                    <LineChart data={data.recentSales} />

                    <div className="mt-4 flex flex-wrap gap-6 text-xl text-white/85">
                        <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#7c5cff]" />Sales</div>
                        <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#00c58e]" />Appointments</div>
                    </div>
                </section>

                <section className="rounded-2xl border border-white/12 bg-[#1a1a1a] p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-[2rem] font-semibold tracking-tight">Upcoming appointments</h2>
                            <p className="text-lg text-white/55">Next 7 days</p>
                        </div>
                        <div className="text-2xl text-white/70">⋮</div>
                    </div>

                    <div className="mt-6 text-5xl font-semibold tracking-tight">{data.upcomingAppointmentsSummary.bookedCount} booked</div>
                    <div className="mt-8 space-y-1 text-xl text-white/80">
                        <p>Confirmed appointments <span className="font-semibold text-white">{data.upcomingAppointmentsSummary.confirmedCount}</span></p>
                        <p>Canceled appointments <span className="font-semibold text-white">{data.upcomingAppointmentsSummary.cancelledCount}</span></p>
                    </div>

                    <BarChart data={data.upcomingAppointments} />

                    <div className="mt-4 flex flex-wrap gap-6 text-xl text-white/85">
                        <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#6d5efc]" />Confirmed</div>
                        <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#e11d48]" />Canceled</div>
                    </div>
                </section>

                <section className="rounded-2xl border border-white/12 bg-[#1a1a1a] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
                    <div className="px-6 pt-6">
                        <h2 className="text-[2rem] font-semibold tracking-tight">Appointments activity</h2>
                    </div>
                    <AppointmentList items={data.appointmentsActivity} emptyMessage="No appointment activity yet" />
                </section>

                <section className="rounded-2xl border border-white/12 bg-[#1a1a1a] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
                    <div className="px-6 pt-6">
                        <h2 className="text-[2rem] font-semibold tracking-tight">Today&apos;s next appointments</h2>
                    </div>
                    <AppointmentList items={data.todayNextAppointments} emptyMessage="No more appointments for today" />
                </section>

                <section className="rounded-2xl border border-white/12 bg-[#1a1a1a] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
                    <div className="px-6 pt-6">
                        <h2 className="text-[2rem] font-semibold tracking-tight">Top services</h2>
                    </div>

                    <div className="px-6 pb-6 pt-8">
                        <div className="grid grid-cols-[1.4fr_0.8fr_0.8fr] gap-4 border-b border-white/12 pb-4 text-lg text-white/60">
                            <div>Service</div>
                            <div className="text-center">This month</div>
                            <div className="text-center">Last month</div>
                        </div>

                        <div>
                            {data.topServices.length === 0 && (
                                <div className="py-12 text-center text-white/55">No service activity yet</div>
                            )}

                            {data.topServices.map((service) => (
                                <div key={service.serviceName} className="grid grid-cols-[1.4fr_0.8fr_0.8fr] gap-4 border-b border-white/8 py-5 last:border-b-0 text-xl">
                                    <div>{service.serviceName}</div>
                                    <div className="text-center">{service.thisMonth}</div>
                                    <div className="text-center">{service.lastMonth}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="rounded-2xl border border-white/12 bg-[#1a1a1a] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
                    <div className="px-6 pt-6">
                        <h2 className="text-[2rem] font-semibold tracking-tight">Top team member</h2>
                    </div>

                    <div className="flex min-h-80 items-center justify-center px-6 pb-6 pt-8">
                        {data.topTeamMember ? (
                            <div className="text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5">
                                    <TrendingUp className="h-8 w-8 text-white" />
                                </div>
                                <div className="mt-6 text-3xl font-semibold">{data.topTeamMember.name}</div>
                                <p className="mt-3 text-lg text-white/70">{formatCurrency(data.topTeamMember.totalSales)} from {data.topTeamMember.appointmentCount} completed appointments this month</p>
                            </div>
                        ) : (
                            <div className="text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5">
                                    <BarChart3 className="h-8 w-8 text-white" />
                                </div>
                                <div className="mt-6 text-4xl font-semibold">No sales this month</div>
                                <p className="mt-4 text-xl text-white/60">Create some sales for sales data to appear</p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    )
}