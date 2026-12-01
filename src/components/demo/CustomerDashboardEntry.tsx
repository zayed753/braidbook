'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import DemoCustomerDashboard from '@/components/demo/DemoCustomerDashboard'
import { isDemoCustomer } from '@/lib/demo/session'

export default function CustomerDashboardEntry() {
    const router = useRouter()
    const allowed = typeof window !== 'undefined' && isDemoCustomer()

    useEffect(() => {
        if (!allowed) {
            router.replace('/')
        }
    }, [allowed, router])

    if (!allowed) {
        return <div className="min-h-screen bg-gray-50" />
    }

    return <DemoCustomerDashboard />
}
