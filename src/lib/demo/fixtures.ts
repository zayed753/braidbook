import type { Appointment, Braider } from '@/components/dashboard/customer/CustomerDashboardLayout'
import type { DashboardOverviewData } from '@/components/dashboard/braider/pages/DashboardOverviewPage'
import type { SalesData } from '@/components/dashboard/braider/pages/sales-types'
import type { CalendarAppointment, CalendarBlockedTime, CalendarClient, CalendarService } from '@/components/dashboard/braider/calendar/types'

function addHours(base: Date, hours: number) {
    const next = new Date(base)
    next.setHours(next.getHours() + hours)
    return next
}

function addDays(base: Date, days: number) {
    const next = new Date(base)
    next.setDate(next.getDate() + days)
    return next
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

function iso(date: Date) {
    return date.toISOString()
}

const FEATURED_BRAIDERS: Braider[] = [
    {
        profile_id: 'demo-braider-emma',
        full_name: 'Emma Collins',
        business_name: 'Emma Crown Braids Studio',
        avatar_url: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=80',
        bio: 'Knotless braids, stitch braids and custom scalp care in Brooklyn.',
        categories: ['Braids', 'Knotless', 'Kids braids'],
    },
    {
        profile_id: 'demo-braider-fiona',
        full_name: 'Fiona Grant',
        business_name: 'Luxe Knotless Lab',
        avatar_url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
        bio: 'Premium knotless and boho braid appointments in Los Angeles.',
        categories: ['Knotless', 'Box braids', 'Boho braids'],
    },
    {
        profile_id: 'demo-braider-nicole',
        full_name: 'Nicole Brooks',
        business_name: 'Crown & Co Braiding',
        avatar_url: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=200&q=80',
        bio: 'Feed-in braids and bridal styling in Chicago.',
        categories: ['Feed-in', 'Cornrows', 'Natural hair'],
    },
    {
        profile_id: 'demo-braider-hannah',
        full_name: 'Hannah Reed',
        business_name: 'Braid District',
        avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
        bio: 'Clean-part stitch braids and low-tension styling in Atlanta.',
        categories: ['Stitch braids', 'Braids', 'Loc retwist'],
    },
    {
        profile_id: 'demo-braider-mia',
        full_name: 'Mia Thompson',
        business_name: 'Silk Section Braids',
        avatar_url: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=200&q=80',
        bio: 'Passion twists and hydration-focused appointments in Austin.',
        categories: ['Twists', 'Passion twists', 'Natural hair'],
    },
    {
        profile_id: 'demo-braider-sophia',
        full_name: 'Sophia Carter',
        business_name: 'The Protective Loft',
        avatar_url: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=200&q=80',
        bio: 'Starter locs, retwists and braid installs in Miami.',
        categories: ['Locs', 'Retwist', 'Braids'],
    },
]

export function getDemoCustomerData() {
    const now = new Date()
    const emma = FEATURED_BRAIDERS[0]
    const fiona = FEATURED_BRAIDERS[1]

    const upcomingAppointments: Appointment[] = [
        {
            id: 'demo-apt-1',
            start_time: iso(addDays(now, 1)),
            end_time: iso(addHours(addDays(now, 1), 3)),
            status: 'confirmed',
            total_price: 180,
            deposit_amount: 45,
            deposit_paid: true,
            service: { id: 'demo-svc-1', name: 'Knotless Braids (Medium)', price: 180, duration: 180 },
            braider: {
                profile_id: emma.profile_id,
                full_name: emma.full_name,
                business_name: emma.business_name,
                avatar_url: emma.avatar_url,
                phone: '+1 718 555 0142',
            },
        },
        {
            id: 'demo-apt-2',
            start_time: iso(addDays(now, 4)),
            end_time: iso(addHours(addDays(now, 4), 3.5)),
            status: 'pending',
            total_price: 220,
            deposit_amount: 55,
            deposit_paid: false,
            service: { id: 'demo-svc-2', name: 'Boho Knotless Braids', price: 220, duration: 210 },
            braider: {
                profile_id: fiona.profile_id,
                full_name: fiona.full_name,
                business_name: fiona.business_name,
                avatar_url: fiona.avatar_url,
                phone: '+1 310 555 0198',
            },
        },
    ]

    const pastAppointments: Appointment[] = [
        {
            id: 'demo-apt-3',
            start_time: iso(addDays(now, -5)),
            end_time: iso(addHours(addDays(now, -5), 3)),
            status: 'completed',
            total_price: 150,
            deposit_amount: 37.5,
            deposit_paid: true,
            service: { id: 'demo-svc-3', name: 'Box Braids (Large)', price: 150, duration: 150 },
            braider: {
                profile_id: emma.profile_id,
                full_name: emma.full_name,
                business_name: emma.business_name,
                avatar_url: emma.avatar_url,
                phone: '+1 718 555 0142',
            },
        },
        {
            id: 'demo-apt-4',
            start_time: iso(addDays(now, -12)),
            end_time: iso(addHours(addDays(now, -12), 2.5)),
            status: 'completed',
            total_price: 195,
            deposit_amount: 48.75,
            deposit_paid: true,
            service: { id: 'demo-svc-4', name: 'Medium Knotless', price: 195, duration: 180 },
            braider: {
                profile_id: fiona.profile_id,
                full_name: fiona.full_name,
                business_name: fiona.business_name,
                avatar_url: fiona.avatar_url,
                phone: '+1 310 555 0198',
            },
        },
        {
            id: 'demo-apt-5',
            start_time: iso(addDays(now, -20)),
            end_time: iso(addHours(addDays(now, -20), 2)),
            status: 'cancelled',
            total_price: 90,
            deposit_amount: 22.5,
            deposit_paid: false,
            service: { id: 'demo-svc-5', name: 'Kids Braids', price: 90, duration: 90 },
            braider: {
                profile_id: emma.profile_id,
                full_name: emma.full_name,
                business_name: emma.business_name,
                avatar_url: emma.avatar_url,
                phone: '+1 718 555 0142',
            },
        },
    ]

    return {
        profile: {
            profile_id: 'demo-customer-maya',
            full_name: 'Maya Roberts',
            email: 'maya@demo.braidbook',
            avatar_url: null,
        },
        upcomingAppointments,
        pastAppointments,
        favorites: [emma, fiona],
        featuredBraiders: FEATURED_BRAIDERS,
    }
}

export function getDemoBraiderData() {
    const now = new Date()
    const profile = {
        profile_id: 'demo-braider-emma',
        user_id: 'demo-user-emma',
        full_name: 'Emma Collins',
        email: 'emma@demo.braidbook',
        phone: '+1 718 555 0142',
        business_name: 'Emma Crown Braids Studio',
        bio: 'Protective styling studio specialising in knotless braids and stitch braids.',
        website: 'https://braidbook.demo',
        deposit_percentage: 25,
        avatar_url: null,
    }

    const services: CalendarService[] = [
        { id: 'demo-svc-1', name: 'Knotless Braids (Medium)', description: 'Includes hair, wash and blow dry.', price: 180, duration: 180, category: 'Knotless', is_active: true },
        { id: 'demo-svc-2', name: 'Box Braids (Large)', description: 'Classic box braids with premium synthetic hair.', price: 150, duration: 150, category: 'Braids', is_active: true },
        { id: 'demo-svc-3', name: 'Kids Braids', description: 'Gentle braiding for children under 12.', price: 90, duration: 90, category: 'Kids braids', is_active: true },
    ]

    const appointments: CalendarAppointment[] = [
        { id: 'demo-cal-1', clientId: 'demo-client-maya', clientName: 'Maya Roberts', clientEmail: 'maya@demo.braidbook', clientPhone: '+1 206 555 0114', serviceId: 'demo-svc-1', serviceName: 'Knotless Braids (Medium)', startTime: iso(addHours(now, 2)), endTime: iso(addHours(now, 5)), totalPrice: 180, depositPaid: true, status: 'confirmed' },
        { id: 'demo-cal-2', clientId: 'demo-client-james', clientName: 'James Mitchell', clientEmail: 'james@demo.braidbook', clientPhone: '+1 503 555 0187', serviceId: 'demo-svc-2', serviceName: 'Box Braids (Large)', startTime: iso(addDays(now, 1)), endTime: iso(addHours(addDays(now, 1), 2.5)), totalPrice: 150, depositPaid: false, status: 'confirmed' },
        { id: 'demo-cal-3', clientId: 'demo-client-maya', clientName: 'Maya Roberts', clientEmail: 'maya@demo.braidbook', clientPhone: '+1 206 555 0114', serviceId: 'demo-svc-3', serviceName: 'Kids Braids', startTime: iso(addDays(now, 2)), endTime: iso(addHours(addDays(now, 2), 1.5)), totalPrice: 90, depositPaid: false, status: 'pending' },
        { id: 'demo-cal-4', clientId: 'demo-client-james', clientName: 'James Mitchell', clientEmail: 'james@demo.braidbook', clientPhone: '+1 503 555 0187', serviceId: 'demo-svc-1', serviceName: 'Knotless Braids (Medium)', startTime: iso(addDays(now, 3)), endTime: iso(addHours(addDays(now, 3), 3)), totalPrice: 180, depositPaid: true, status: 'confirmed' },
        { id: 'demo-cal-5', clientId: 'demo-client-maya', clientName: 'Maya Roberts', clientEmail: 'maya@demo.braidbook', clientPhone: '+1 206 555 0114', serviceId: 'demo-svc-2', serviceName: 'Box Braids (Large)', startTime: iso(addDays(now, -2)), endTime: iso(addHours(addDays(now, -2), 2.5)), totalPrice: 150, depositPaid: true, status: 'completed' },
        { id: 'demo-cal-6', clientId: 'demo-client-james', clientName: 'James Mitchell', clientEmail: 'james@demo.braidbook', clientPhone: '+1 503 555 0187', serviceId: 'demo-svc-1', serviceName: 'Knotless Braids (Medium)', startTime: iso(addDays(now, -6)), endTime: iso(addHours(addDays(now, -6), 3)), totalPrice: 180, depositPaid: true, status: 'completed' },
    ]

    const blockedTimes: CalendarBlockedTime[] = [
        { id: 'demo-block-1', title: 'Lunch break', notes: null, startTime: iso(addHours(startOfDay(addDays(now, 1)), 12)), endTime: iso(addHours(startOfDay(addDays(now, 1)), 13)), isAllDay: false },
        { id: 'demo-block-2', title: 'Day off', notes: 'Personal appointment', startTime: iso(startOfDay(addDays(now, 5))), endTime: iso(endOfDay(addDays(now, 5))), isAllDay: true },
    ]

    const clients: CalendarClient[] = [
        { id: 'demo-client-maya', name: 'Maya Roberts', email: 'maya@demo.braidbook', phone: '+1 206 555 0114', avatar_url: null, isRegistered: true, appointmentCount: 3, totalSpent: 420, lastVisit: appointments[0].startTime, createdAt: appointments[5].startTime },
        { id: 'demo-client-james', name: 'James Mitchell', email: 'james@demo.braidbook', phone: '+1 503 555 0187', avatar_url: null, isRegistered: true, appointmentCount: 3, totalSpent: 510, lastVisit: appointments[1].startTime, createdAt: appointments[4].startTime },
    ]

    const monthAppointments = appointments.filter((apt) => new Date(apt.startTime) >= startOfDay(new Date(now.getFullYear(), now.getMonth(), 1)))
    const completedAppointments = monthAppointments.filter((apt) => apt.status === 'completed')

    const salesData: SalesData = {
        totalRevenue: completedAppointments.reduce((sum, apt) => sum + apt.totalPrice, 0),
        totalDeposits: monthAppointments.reduce((sum, apt) => sum + (apt.depositPaid ? apt.totalPrice * 0.25 : 0), 0),
        appointmentCount: monthAppointments.length,
        completedCount: completedAppointments.length,
        appointments: monthAppointments.map((apt) => ({
            id: apt.id,
            client_name: apt.clientName,
            total_price: apt.totalPrice,
            deposit_amount: apt.totalPrice * 0.25,
            deposit_paid: apt.depositPaid,
            status: apt.status,
            start_time: apt.startTime,
            end_time: apt.endTime,
            service: { name: apt.serviceName, price: apt.totalPrice, duration: 180 },
        })),
        payments: completedAppointments.map((apt) => ({
            amount: apt.totalPrice,
            payment_method: 'card',
            created_at: apt.startTime,
        })),
    }

    const lastSevenDaysStart = startOfDay(addDays(now, -6))
    const todayStart = startOfDay(now)
    const upcomingWindowEnd = endOfDay(addDays(now, 6))

    const recentSales = Array.from({ length: 7 }, (_, index) => {
        const date = addDays(lastSevenDaysStart, index)
        const bucketStart = startOfDay(date)
        const bucketEnd = endOfDay(date)
        const bucketAppointments = appointments.filter((appointment) => {
            const appointmentDate = new Date(appointment.startTime)
            return appointmentDate >= bucketStart && appointmentDate <= bucketEnd
        })

        return {
            dateKey: bucketStart.toISOString(),
            dayLabel: bucketStart.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
            sales: bucketAppointments
                .filter((appointment) => appointment.status === 'completed')
                .reduce((sum, appointment) => sum + appointment.totalPrice, 0),
            appointments: bucketAppointments.filter((appointment) => appointment.status !== 'cancelled').length,
        }
    })

    const upcomingAppointments = Array.from({ length: 7 }, (_, index) => {
        const date = addDays(todayStart, index)
        const bucketStart = startOfDay(date)
        const bucketEnd = endOfDay(date)
        const bucketAppointments = appointments.filter((appointment) => {
            const appointmentDate = new Date(appointment.startTime)
            return appointmentDate >= bucketStart && appointmentDate <= bucketEnd
        })

        return {
            dateKey: bucketStart.toISOString(),
            dayLabel: bucketStart.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
            confirmed: bucketAppointments.filter((appointment) => appointment.status === 'confirmed' || appointment.status === 'pending').length,
            cancelled: bucketAppointments.filter((appointment) => appointment.status === 'cancelled').length,
        }
    })

    const appointmentsActivity = appointments
        .slice()
        .sort((left, right) => new Date(right.startTime).getTime() - new Date(left.startTime).getTime())
        .map((appointment) => ({
            id: appointment.id,
            startTime: appointment.startTime,
            status: appointment.status,
            serviceName: appointment.serviceName,
            duration: 180,
            clientName: appointment.clientName,
            teamMemberName: profile.full_name,
            totalPrice: appointment.totalPrice,
        }))

    const todayNextAppointments = appointments
        .filter((appointment) => {
            const appointmentDate = new Date(appointment.startTime)
            return appointmentDate >= now
                && appointmentDate >= todayStart
                && appointmentDate <= endOfDay(now)
                && appointment.status !== 'cancelled'
                && appointment.status !== 'completed'
        })
        .map((appointment) => ({
            id: appointment.id,
            startTime: appointment.startTime,
            status: appointment.status,
            serviceName: appointment.serviceName,
            duration: 180,
            clientName: appointment.clientName,
            teamMemberName: profile.full_name,
            totalPrice: appointment.totalPrice,
        }))

    const dashboardData: DashboardOverviewData = {
        recentSales,
        recentSalesSummary: {
            totalRevenue: recentSales.reduce((sum, day) => sum + day.sales, 0),
            appointmentCount: recentSales.reduce((sum, day) => sum + day.appointments, 0),
        },
        upcomingAppointments,
        upcomingAppointmentsSummary: {
            bookedCount: appointments.filter((appointment) => {
                const appointmentDate = new Date(appointment.startTime)
                return appointmentDate >= todayStart && appointmentDate <= upcomingWindowEnd
            }).length,
            confirmedCount: upcomingAppointments.reduce((sum, day) => sum + day.confirmed, 0),
            cancelledCount: upcomingAppointments.reduce((sum, day) => sum + day.cancelled, 0),
        },
        appointmentsActivity,
        todayNextAppointments,
        topServices: [
            { serviceName: 'Knotless Braids (Medium)', thisMonth: 3, lastMonth: 2 },
            { serviceName: 'Box Braids (Large)', thisMonth: 2, lastMonth: 1 },
            { serviceName: 'Kids Braids', thisMonth: 1, lastMonth: 1 },
        ],
        topTeamMember: {
            name: profile.full_name,
            totalSales: salesData.totalRevenue,
            appointmentCount: completedAppointments.length,
        },
    }

    const notifications = [
        { id: 'demo-notif-1', type: 'appointment', title: 'New booking', message: 'Maya Roberts booked Knotless Braids (Medium)', created_at: iso(addHours(now, -1)), is_read: false },
        { id: 'demo-notif-2', type: 'appointment', title: 'Upcoming appointment', message: 'James Mitchell arrives in 2 hours', created_at: iso(addHours(now, -3)), is_read: false },
        { id: 'demo-notif-3', type: 'payment', title: 'Payment received', message: '$180 card payment completed', created_at: iso(addDays(now, -2)), is_read: true },
    ]

    return {
        profile,
        services,
        clients,
        salesData,
        dashboardData,
        appointments,
        blockedTimes,
        notifications,
        showSetupBanner: false,
    }
}
