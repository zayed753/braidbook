'use client'

import CustomerDashboardLayout from '@/components/dashboard/customer/CustomerDashboardLayout'
import { getDemoCustomerData } from '@/lib/demo/fixtures'

export default function DemoCustomerDashboard() {
    const data = getDemoCustomerData()

    return <CustomerDashboardLayout {...data} demoMode />
}
