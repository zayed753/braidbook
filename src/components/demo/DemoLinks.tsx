'use client'

import { useRouter } from 'next/navigation'
import { startDemoSession } from '@/lib/demo/session'

export function DemoSellerLink({
    children,
    className,
}: {
    children: React.ReactNode
    className?: string
}) {
    const router = useRouter()

    return (
        <button
            type="button"
            className={className}
            onClick={() => {
                startDemoSession('braider')
                router.push('/onboarding/braider')
            }}
        >
            {children}
        </button>
    )
}

export function DemoCustomerLink({
    children,
    className,
}: {
    children: React.ReactNode
    className?: string
}) {
    const router = useRouter()

    return (
        <button
            type="button"
            className={className}
            onClick={() => {
                startDemoSession('customer')
                router.push('/dashboard/customer')
            }}
        >
            {children}
        </button>
    )
}
