'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Scissors, UserRound } from 'lucide-react'
import { loginDemo } from '@/lib/actions/auth-actions'
import { startDemoSession } from '@/lib/demo/session'
import { toast } from 'sonner'

type DemoEntryButtonsProps = {
    compact?: boolean
}

export default function DemoEntryButtons({ compact = false }: DemoEntryButtonsProps) {
    const router = useRouter()
    const [pendingRole, setPendingRole] = useState<'customer' | 'braider' | null>(null)
    const [, startTransition] = useTransition()

    const enterDemo = (role: 'customer' | 'braider') => {
        const target = role === 'braider' ? '/dashboard/braider' : '/dashboard/customer'
        setPendingRole(role)
        router.replace(target)

        startTransition(async () => {
            const result = await loginDemo(role)
            if (result?.error) {
                toast.error(result.error)
                toast.message('Offline demo mode', {
                    description: 'Loading the UI preview without Supabase data.',
                })
                startDemoSession(role)
                router.replace(target)
            } else {
                router.replace(result?.redirectTo ?? target)
                router.refresh()
            }
            setPendingRole(null)
        })
    }

    const buttonClass = compact
        ? 'rounded-full px-4 py-2.5 text-[13px] font-semibold transition disabled:opacity-60'
        : 'inline-flex items-center gap-2 rounded-full px-5 py-3 text-[14px] font-semibold transition disabled:opacity-60'

    return (
        <div className={`flex items-center ${compact ? 'gap-2' : 'gap-3'}`}>
            <button
                type="button"
                onClick={() => enterDemo('customer')}
                disabled={pendingRole !== null}
                className={`${buttonClass} border border-[#d9d4cf] bg-white text-[#141414] shadow-[0_6px_14px_rgba(20,20,20,0.05)] hover:bg-[#faf8f5]`}
            >
                {pendingRole === 'customer' ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserRound className="h-4 w-4" />}
                Try demo customer
            </button>
            <button
                type="button"
                onClick={() => enterDemo('braider')}
                disabled={pendingRole !== null}
                className={`${buttonClass} bg-[#141414] text-white hover:bg-[#2a2725]`}
            >
                {pendingRole === 'braider' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scissors className="h-4 w-4" />}
                Try demo braider
            </button>
        </div>
    )
}
