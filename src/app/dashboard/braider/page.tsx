import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BraiderDashboardEntry from '@/components/demo/BraiderDashboardEntry'
import BraiderDashboardLayout from '@/components/dashboard/braider/calendar/BraiderDashboardLayout'
import type { CalendarAppointment, CalendarBlockedTime } from '@/components/dashboard/braider/calendar/types'
import type { SalesData } from '@/components/dashboard/braider/pages/sales-types'

interface AppointmentRow {
    id: string
    client_id: string | null
    client_name: string | null
    client_email: string | null
    client_phone: string | null
    total_price: number | string
    deposit_amount: number | string | null
    deposit_paid: boolean | null
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show'
    start_time: string
    end_time: string
    service_id?: string | null
    service: {
        name: string
        price: number
        duration: number
    } | {
        name: string
        price: number
        duration: number
    }[] | null
}

interface BlockedTimeRow {
    id: string
    title: string
    notes: string | null
    start_time: string
    end_time: string
    is_all_day: boolean
}

function startOfDay(date: Date) {
    const next = new Date(date)
    next.setHours(0, 0, 0, 0)
    return next
}

function endOfDay(date: Date) {
    const next = new Date(date)
    next.setHours(23, 59, 59, 999)
    return next
}

function addDays(date: Date, days: number) {
    const next = new Date(date)
    next.setDate(next.getDate() + days)
    return next
}

function getServiceDetails(appointment: AppointmentRow) {
    if (Array.isArray(appointment.service)) {
        return appointment.service[0] ?? null
    }

    return appointment.service
}

export default async function BraiderDashboard() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return <BraiderDashboardEntry />
    }

    // Get the BRAIDER profile specifically
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .eq('user_type', 'braider')
        .single()

    if (!profile) {
        // If no braider profile, maybe redirect to onboarding
        redirect('/onboarding/braider')
    }

    // Fetch services
    const { data: services } = await supabase
        .from('services')
        .select('*')
        .eq('braider_id', profile.profile_id)
        .order('created_at', { ascending: false })

    // Fetch clients (unique clients from appointments)
    const { data: appointments } = await supabase
        .from('appointments')
        .select(`
            id,
            client_id,
            client_name,
            client_email,
            client_phone,
            total_price,
            deposit_amount,
            deposit_paid,
            status,
            start_time,
            end_time,
            service:services(name, price, duration)
        `)
        .eq('braider_id', profile.profile_id)
        .order('start_time', { ascending: false })

    const appointmentRows = (appointments || []) as AppointmentRow[]

    const { data: blockedTimes } = await supabase
        .from('blocked_times')
        .select('id, title, notes, start_time, end_time, is_all_day')
        .eq('braider_id', profile.profile_id)
        .order('start_time', { ascending: true })

    const blockedTimeRows = (blockedTimes || []) as BlockedTimeRow[]

    // Build clients list from appointments
    const clientMap = new Map()
    appointmentRows.forEach(apt => {
        const clientKey = apt.client_id || apt.client_email
        if (clientKey) {
            const existing = clientMap.get(clientKey)
            clientMap.set(clientKey, {
                id: clientKey,
                name: apt.client_name || 'Unknown',
                email: apt.client_email,
                phone: apt.client_phone,
                avatar_url: null,
                isRegistered: !!apt.client_id,
                appointmentCount: (existing?.appointmentCount || 0) + 1,
                totalSpent: (existing?.totalSpent || 0) + (apt.status === 'completed' ? Number(apt.total_price) : 0),
                lastVisit: existing?.lastVisit || apt.start_time,
                createdAt: existing?.createdAt
                    ? (new Date(existing.createdAt) < new Date(apt.start_time) ? existing.createdAt : apt.start_time)
                    : apt.start_time,
            })
        }
    })
    const clients = Array.from(clientMap.values())

    const calendarAppointments: CalendarAppointment[] = appointmentRows.map((appointment) => {
        const service = getServiceDetails(appointment)

        return {
            id: appointment.id,
            clientId: appointment.client_id,
            clientName: appointment.client_name || 'Walk-In',
            clientEmail: appointment.client_email,
            clientPhone: appointment.client_phone,
            serviceId: appointment.service_id || null,
            serviceName: service?.name || 'Service',
            startTime: appointment.start_time,
            endTime: appointment.end_time,
            totalPrice: Number(appointment.total_price),
            depositPaid: Boolean(appointment.deposit_paid),
            status: appointment.status,
        }
    })

    const calendarBlockedTimes: CalendarBlockedTime[] = blockedTimeRows.map((blockedTime) => ({
        id: blockedTime.id,
        title: blockedTime.title,
        notes: blockedTime.notes,
        startTime: blockedTime.start_time,
        endTime: blockedTime.end_time,
        isAllDay: blockedTime.is_all_day,
    }))

    // Calculate sales data
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const monthAppointments = appointments?.filter(
        apt => new Date(apt.start_time) >= startOfMonth
    ) || []

    const completedAppointments = monthAppointments.filter(a => a.status === 'completed')

    const { data: payments } = await supabase
        .from('payments')
        .select('amount, payment_method, created_at')
        .eq('braider_id', profile.profile_id)
        .order('created_at', { ascending: false })
        .limit(50)

    const { data: notifications } = await supabase
        .from('notifications')
        .select('id, type, title, message, created_at, is_read')
        .eq('user_id', profile.profile_id)
        .order('created_at', { ascending: false })
        .limit(20)

    const salesData: SalesData = {
        totalRevenue: completedAppointments.reduce((sum, a) => sum + Number(a.total_price), 0),
        totalDeposits: monthAppointments.reduce((sum, a) => sum + (a.deposit_paid ? Number(a.deposit_amount || 0) : 0), 0),
        appointmentCount: monthAppointments.length,
        completedCount: completedAppointments.length,
        appointments: monthAppointments,
        payments: payments || [],
    }

    // Check if onboarding is completed
    const showSetupBanner = !profile.onboarding_completed || !profile.business_name

    const now = new Date()
    const todayStart = startOfDay(now)
    const todayEnd = endOfDay(now)
    const lastSevenDaysStart = startOfDay(addDays(now, -6))
    const upcomingWindowEnd = endOfDay(addDays(now, 6))

    const recentSales = Array.from({ length: 7 }, (_, index) => {
        const date = addDays(lastSevenDaysStart, index)
        const bucketStart = startOfDay(date)
        const bucketEnd = endOfDay(date)
        const bucketAppointments = appointmentRows.filter((appointment) => {
            const appointmentDate = new Date(appointment.start_time)
            return appointmentDate >= bucketStart && appointmentDate <= bucketEnd
        })

        return {
            dateKey: bucketStart.toISOString(),
            dayLabel: bucketStart.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
            sales: bucketAppointments
                .filter((appointment) => appointment.status === 'completed')
                .reduce((sum, appointment) => sum + Number(appointment.total_price), 0),
            appointments: bucketAppointments.filter((appointment) => appointment.status !== 'cancelled').length,
        }
    })

    const upcomingAppointments = Array.from({ length: 7 }, (_, index) => {
        const date = addDays(todayStart, index)
        const bucketStart = startOfDay(date)
        const bucketEnd = endOfDay(date)
        const bucketAppointments = appointmentRows.filter((appointment) => {
            const appointmentDate = new Date(appointment.start_time)
            return appointmentDate >= bucketStart && appointmentDate <= bucketEnd
        })

        return {
            dateKey: bucketStart.toISOString(),
            dayLabel: bucketStart.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
            confirmed: bucketAppointments.filter((appointment) => appointment.status === 'confirmed' || appointment.status === 'pending').length,
            cancelled: bucketAppointments.filter((appointment) => appointment.status === 'cancelled').length,
        }
    })

    const appointmentsActivity = appointmentRows
        .slice()
        .sort((left, right) => new Date(right.start_time).getTime() - new Date(left.start_time).getTime())
        .slice(0, 12)
        .map((appointment) => {
            const service = getServiceDetails(appointment)

            return {
                id: appointment.id,
                startTime: appointment.start_time,
                status: appointment.status,
                serviceName: service?.name || 'Service',
                duration: service?.duration || 0,
                clientName: appointment.client_name || 'Walk-In',
                teamMemberName: profile.full_name || 'Braider',
                totalPrice: Number(appointment.total_price),
            }
        })

    const todayNextAppointments = appointmentRows
        .filter((appointment) => {
            const appointmentDate = new Date(appointment.start_time)
            return appointmentDate >= now
                && appointmentDate >= todayStart
                && appointmentDate <= todayEnd
                && appointment.status !== 'cancelled'
                && appointment.status !== 'completed'
                && appointment.status !== 'no_show'
        })
        .sort((left, right) => new Date(left.start_time).getTime() - new Date(right.start_time).getTime())
        .map((appointment) => {
            const service = getServiceDetails(appointment)

            return {
                id: appointment.id,
                startTime: appointment.start_time,
                status: appointment.status,
                serviceName: service?.name || 'Service',
                duration: service?.duration || 0,
                clientName: appointment.client_name || 'Walk-In',
                teamMemberName: profile.full_name || 'Braider',
                totalPrice: Number(appointment.total_price),
            }
        })

    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)

    const serviceMap = new Map<string, { serviceName: string; thisMonth: number; lastMonth: number }>()

    appointmentRows.forEach((appointment) => {
        if (appointment.status === 'cancelled') {
            return
        }

        const service = getServiceDetails(appointment)
        const serviceName = service?.name || 'Service'
        const entry = serviceMap.get(serviceName) || { serviceName, thisMonth: 0, lastMonth: 0 }
        const appointmentDate = new Date(appointment.start_time)

        if (appointmentDate >= thisMonthStart && appointmentDate < nextMonthStart) {
            entry.thisMonth += 1
        } else if (appointmentDate >= lastMonthStart && appointmentDate < thisMonthStart) {
            entry.lastMonth += 1
        }

        serviceMap.set(serviceName, entry)
    })

    const topServices = Array.from(serviceMap.values())
        .sort((left, right) => {
            if (right.thisMonth === left.thisMonth) {
                return right.lastMonth - left.lastMonth
            }

            return right.thisMonth - left.thisMonth
        })
        .slice(0, 5)

    const currentMonthCompletedAppointments = appointmentRows.filter((appointment) => {
        const appointmentDate = new Date(appointment.start_time)
        return appointment.status === 'completed'
            && appointmentDate >= thisMonthStart
            && appointmentDate < nextMonthStart
    })

    const topTeamMember = currentMonthCompletedAppointments.length > 0
        ? {
            name: profile.full_name || 'Braider',
            totalSales: currentMonthCompletedAppointments.reduce((sum, appointment) => sum + Number(appointment.total_price), 0),
            appointmentCount: currentMonthCompletedAppointments.length,
        }
        : null

    const dashboardData = {
        recentSales,
        recentSalesSummary: {
            totalRevenue: recentSales.reduce((sum, day) => sum + day.sales, 0),
            appointmentCount: recentSales.reduce((sum, day) => sum + day.appointments, 0),
        },
        upcomingAppointments,
        upcomingAppointmentsSummary: {
            bookedCount: appointmentRows.filter((appointment) => {
                const appointmentDate = new Date(appointment.start_time)
                return appointmentDate >= todayStart
                    && appointmentDate <= upcomingWindowEnd
            }).length,
            confirmedCount: upcomingAppointments.reduce((sum, day) => sum + day.confirmed, 0),
            cancelledCount: upcomingAppointments.reduce((sum, day) => sum + day.cancelled, 0),
        },
        appointmentsActivity,
        todayNextAppointments,
        topServices,
        topTeamMember,
    }

    return (
        <BraiderDashboardLayout
            profile={profile}
            services={services || []}
            clients={clients}
            salesData={salesData}
            dashboardData={dashboardData}
            appointments={calendarAppointments}
            blockedTimes={calendarBlockedTimes}
            notifications={notifications || []}
            showSetupBanner={showSetupBanner}
        />
    )
}
