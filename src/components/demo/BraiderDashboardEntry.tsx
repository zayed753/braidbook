'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import DemoBraiderDashboard from '@/components/demo/DemoBraiderDashboard'
import { isDemoBraider } from '@/lib/demo/session'

export default function BraiderDashboardEntry() {
    const router = useRouter()
    const allowed = typeof window !== 'undefined' && isDemoBraider()

    useEffect(() => {
        if (!allowed) {
            router.replace('/')
        }
    }, [allowed, router])

    if (!allowed) {
        return <div className="min-h-screen bg-[#0b0b0c]" />
    }

    return <DemoBraiderDashboard />
}
