import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, Calendar, Clock, MapPin } from 'lucide-react'
import { formatUsdPrice } from '@/lib/currency'
import { formatStudioDateTime, resolveStudioTimeZone } from '@/lib/studio-timezone'

export default async function ConfirmationPage({
    searchParams,
}: {
    searchParams: Promise<{ id?: string; paid?: string }>
}) {
    const supabase = await createClient()
    const params = await searchParams
    const appointmentId = params.id

    if (!appointmentId) notFound()

    const { data: appointment } = await supabase
        .from('appointments')
        .select('*, braider:braider_id(business_name, full_name, address, deposit_percentage), service:service_id(name)')
        .eq('id', appointmentId)
        .single()

    if (!appointment) notFound()

    const braiderRecord = Array.isArray(appointment.braider) ? appointment.braider[0] : appointment.braider
    const studioTimeZone = resolveStudioTimeZone(braiderRecord?.address as { country?: string; division?: string } | null)
    const { dateLabel, timeLabel, timeZoneLabel } = formatStudioDateTime(appointment.start_time, studioTimeZone)
    const depositPaid = appointment.deposit_paid
    const depositAmount = Number(appointment.deposit_amount ?? 0)
    const depositPercentage = braiderRecord?.deposit_percentage ?? 25

    return (
        <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-4">
            <div className="max-w-lg w-full bg-white p-12 rounded-[40px] shadow-2xl shadow-zinc-200/50 border border-zinc-100 text-center space-y-8">
                <div className="flex justify-center">
                    <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-12 h-12 text-emerald-500" />
                    </div>
                </div>

                <div className="space-y-2">
                    <h1 className="text-3xl font-black tracking-tight">Booking Confirmed!</h1>
                    <p className="text-zinc-500 font-medium text-lg">Your appointment has been successfully scheduled.</p>
                    {depositPaid ? (
                        <p className="text-sm font-medium text-emerald-700">
                            Deposit paid ({formatUsdPrice(depositAmount)} · {depositPercentage}%)
                        </p>
                    ) : (
                        <p className="text-sm font-medium text-amber-700">
                            Deposit still pending — return to checkout to complete your booking.
                        </p>
                    )}
                </div>

                <div className="p-8 bg-zinc-50 rounded-3xl text-left space-y-4">
                    <div className="flex items-center gap-4 text-zinc-900 font-bold">
                        <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-zinc-100 flex items-center justify-center">
                            <Calendar className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-widest">Date</p>
                            <p>{dateLabel}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 text-zinc-900 font-bold">
                        <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-zinc-100 flex items-center justify-center">
                            <Clock className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-widest">Time</p>
                            <p>{timeLabel}</p>
                            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">Studio time · {timeZoneLabel}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 text-zinc-900 font-bold">
                        <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-zinc-100 flex items-center justify-center">
                            <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-widest">Store</p>
                            <p>{braiderRecord?.business_name || braiderRecord?.full_name}</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-4 pt-4">
                    <Link
                        href="/dashboard/customer"
                        className="block w-full py-4 px-4 bg-black text-white font-bold rounded-2xl hover:opacity-90 transition-opacity text-center shadow-lg shadow-black/10"
                    >
                        Manage Bookings
                    </Link>
                    <Link
                        href="/"
                        className="block w-full py-4 px-4 bg-white border-2 border-zinc-100 text-zinc-600 font-bold rounded-2xl hover:bg-zinc-50 transition-all text-center"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    )
}
