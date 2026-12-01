import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { isStripeEnabled } from '@/lib/stripe/server'
import DepositCheckoutClient from '@/components/booking/DepositCheckoutClient'

export default async function DepositPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>
    searchParams: Promise<{ id?: string }>
}) {
    const supabase = await createClient()
    const { id: braiderId } = await params
    const { id: appointmentId } = await searchParams

    if (!appointmentId) notFound()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect(`/login?type=customer&next=/book/${braiderId}/deposit?id=${appointmentId}`)
    }

    const { data: appointment } = await supabase
        .from('appointments')
        .select('id, deposit_amount, deposit_paid, status, braider_id, service:service_id(name), braider:braider_id(business_name, full_name, deposit_percentage)')
        .eq('id', appointmentId)
        .eq('braider_id', braiderId)
        .maybeSingle()

    if (!appointment) notFound()

    if (appointment.deposit_paid) {
        redirect(`/book/${braiderId}/confirm?id=${appointmentId}`)
    }

    const braiderRecord = Array.isArray(appointment.braider) ? appointment.braider[0] : appointment.braider
    const serviceRecord = Array.isArray(appointment.service) ? appointment.service[0] : appointment.service
    const depositAmount = Number(appointment.deposit_amount ?? 0)
    const depositPercentage = braiderRecord?.deposit_percentage ?? 25

    return (
        <div className="min-h-screen bg-zinc-50">
            <nav className="flex h-16 items-center border-b bg-white px-4 md:px-8">
                <Link href={`/book/${braiderId}/select-time`} className="flex items-center gap-2 font-bold hover:text-zinc-600 transition-colors">
                    <ChevronLeft className="h-5 w-5" /> Back
                </Link>
            </nav>

            <main className="mx-auto max-w-lg px-4 py-12">
                <header className="mb-8 text-center">
                    <h1 className="text-3xl font-black tracking-tight">Pay your deposit</h1>
                    <p className="mt-2 text-zinc-500">
                        {isStripeEnabled()
                            ? 'Stripe checkout is enabled in this environment — return here if checkout was interrupted.'
                            : 'Demo deposit step — required before your booking is confirmed.'}
                    </p>
                </header>

                <div className="rounded-[32px] border border-zinc-100 bg-white p-8 shadow-xl shadow-zinc-200/50">
                    <DepositCheckoutClient
                        appointmentId={appointmentId}
                        braiderId={braiderId}
                        depositAmount={depositAmount}
                        depositPercentage={depositPercentage}
                        serviceName={serviceRecord?.name ?? 'Service'}
                        studioName={braiderRecord?.business_name || braiderRecord?.full_name || 'Studio'}
                    />
                </div>
            </main>
        </div>
    )
}
