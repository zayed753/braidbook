import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import TimeSlotPickerWrapper from '@/components/booking/TimeSlotPickerWrapper'
import { ChevronLeft } from 'lucide-react'
import { resolveStudioTimeZone } from '@/lib/studio-timezone'

export default async function SelectTimePage({
    params,
    searchParams
}: {
    params: { id: string },
    searchParams: { service: string }
}) {
    const supabase = await createClient()
    const { id } = await params
    const { service: serviceId } = await searchParams

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('profile_id', id)
        .single()

    const { data: service } = await supabase
        .from('services')
        .select('*')
        .eq('id', serviceId)
        .single()

    if (!profile || !service) notFound()

    const studioTimeZone = resolveStudioTimeZone(profile.address as { country?: string; division?: string } | null)

    return (
        <div className="min-h-screen bg-zinc-50">
            <nav className="h-16 bg-white border-b flex items-center px-4 md:px-8">
                <Link href={`/book/${id}`} className="flex items-center gap-2 font-bold hover:text-zinc-600 transition-colors">
                    <ChevronLeft className="w-5 h-5" /> Back
                </Link>
            </nav>

            <main className="max-w-4xl mx-auto px-4 py-12">
                <header className="mb-12">
                    <h1 className="text-3xl font-black tracking-tight mb-2">Choose a time</h1>
                    <p className="text-zinc-500 font-medium">with {profile.business_name || profile.full_name} for {service.name}</p>
                </header>

                <div className="bg-white p-8 rounded-3xl shadow-xl shadow-zinc-200/50 border border-zinc-100">
                    <TimeSlotPickerWrapper braiderId={id} serviceId={serviceId} studioTimeZone={studioTimeZone} />
                </div>
            </main>
        </div>
    )
}
