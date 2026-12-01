export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show'

export interface CalendarAppointment {
    id: string
    clientId: string | null
    clientName: string
    clientEmail: string | null
    clientPhone: string | null
    serviceId: string | null
    serviceName: string
    startTime: string
    endTime: string
    totalPrice: number
    depositPaid: boolean
    status: AppointmentStatus
}

export interface CalendarBlockedTime {
    id: string
    title: string
    notes: string | null
    startTime: string
    endTime: string
    isAllDay: boolean
}

export interface CalendarClient {
    id: string
    name: string
    email: string
    phone: string | null
    avatar_url: string | null
    isRegistered: boolean
    appointmentCount?: number
    totalSpent?: number
    lastVisit?: string
    createdAt?: string
}

export interface CalendarService {
    id: string
    name: string
    description: string | null
    price: number
    duration: number
    category: string | null
    is_active: boolean
}

export interface CalendarSettingsState {
    zoom: number
    quickActions: boolean
}