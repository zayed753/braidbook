'use client'

import { useState, useTransition } from 'react'
import { completeDemoDeposit } from '@/lib/actions/booking-actions'
import { formatUsdPrice } from '@/lib/currency'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

type DepositCheckoutClientProps = {
    appointmentId: string
    braiderId: string
    depositAmount: number
    depositPercentage: number
    serviceName: string
    studioName: string
}

export default function DepositCheckoutClient({
    appointmentId,
    braiderId,
    depositAmount,
    depositPercentage,
    serviceName,
    studioName,
}: DepositCheckoutClientProps) {
    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    const payDeposit = () => {
        setError(null)
        startTransition(async () => {
            const formData = new FormData()
            formData.set('appointmentId', appointmentId)
            formData.set('braiderId', braiderId)

            const result = await completeDemoDeposit(formData)
            if (result?.error) {
                setError(result.error)
                toast.error(result.error)
            }
        })
    }

    return (
        <div className="space-y-6">
            <div className="rounded-3xl border border-zinc-100 bg-zinc-50 p-6 text-left">
                <p className="text-sm font-semibold uppercase tracking-widest text-zinc-500">Deposit due now</p>
                <p className="mt-3 text-4xl font-black text-zinc-900">{formatUsdPrice(depositAmount)}</p>
                <p className="mt-2 text-sm text-zinc-600">
                    {depositPercentage}% deposit for {serviceName} at {studioName}
                </p>
            </div>

            <p className="text-sm leading-relaxed text-zinc-600">
                Live Stripe checkout is used when configured. In this demo environment, tap below to simulate paying your deposit
                and confirm the appointment.
            </p>

            {error ? (
                <p className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>
            ) : null}

            <button
                type="button"
                onClick={payDeposit}
                disabled={isPending}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-black py-4 text-base font-bold text-white disabled:opacity-60"
            >
                {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                {isPending ? 'Processing deposit…' : `Pay ${formatUsdPrice(depositAmount)} deposit (demo)`}
            </button>
        </div>
    )
}
