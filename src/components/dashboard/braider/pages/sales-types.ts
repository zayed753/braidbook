export interface SalesAppointment {
    id: string
    status: string
    total_price: number | string
    deposit_amount?: number | string | null
    deposit_paid?: boolean | null
    start_time: string
    client_name?: string | null
    service?: { name?: string } | { name?: string }[] | null
}

export interface SalesPayment {
    amount?: number | string
    payment_method?: string | null
    created_at?: string | null
}

export interface SalesData {
    totalRevenue: number
    totalDeposits: number
    appointmentCount: number
    completedCount: number
    appointments: SalesAppointment[]
    payments: SalesPayment[]
}
