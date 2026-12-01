'use client'

import BraiderDashboardLayout from '@/components/dashboard/braider/calendar/BraiderDashboardLayout'
import { getDemoBraiderData } from '@/lib/demo/fixtures'

export default function DemoBraiderDashboard() {
    const data = getDemoBraiderData()

    return <BraiderDashboardLayout {...data} demoMode />
}
