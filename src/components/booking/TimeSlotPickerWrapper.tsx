'use client'

import { useState } from 'react'
import Link from 'next/link'
import TimeSlotPicker from './TimeSlotPicker'
import { createAppointment } from '@/lib/actions/booking-actions'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default function TimeSlotPickerWrapper({
    braiderId,
    serviceId,
    studioTimeZone,
}: {
    braiderId: string
    serviceId: string
    studioTimeZone: string
}) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const needsLogin = error?.toLowerCase().includes('log in')

    const handleConfirm = async (startTime: Date) => {
        setLoading(true)
        setError(null)

        const formData = new FormData()
        formData.append('braiderId', braiderId)
        formData.append('serviceId', serviceId)
        formData.append('startTime', startTime.toISOString())

        const result = await createAppointment(formData)
        if (result?.error) {
            setError(result.error)
            toast.error(result.error)
            setLoading(false)
            return
        }

        if (result?.checkoutUrl) {
            toast.message('Redirecting to secure checkout', {
                description: 'Pay your deposit to confirm the appointment.',
            })
            window.location.href = result.checkoutUrl
            return
        }

        setLoading(false)
    }

    return (
        <div className="space-y-6">
            {error && (
                <div className="space-y-3 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl font-medium text-sm">
                    <p>{error}</p>
                    {needsLogin ? (
                        <Link
                            href={`/login?type=customer&next=/book/${braiderId}/select-time?service=${serviceId}`}
                            className="inline-flex font-semibold text-[#141414] underline underline-offset-2"
                        >
                            Log in to continue booking
                        </Link>
                    ) : null}
                </div>
            )}

            {loading ? (
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                    <Loader2 className="w-12 h-12 animate-spin text-black" />
                    <p className="font-bold text-lg">Securing your appointment...</p>
                </div>
            ) : (
                <TimeSlotPicker
                    braiderId={braiderId}
                    serviceId={serviceId}
                    studioTimeZone={studioTimeZone}
                    onConfirm={handleConfirm}
                />
            )}
        </div>
    )
}
