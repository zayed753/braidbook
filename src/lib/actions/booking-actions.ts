'use server'

import { createClient } from '@/lib/supabase/server'
import { sendBookingConfirmationEmail } from '@/lib/email/booking-confirmation'
import { createDepositCheckoutSession, isStripeEnabled } from '@/lib/stripe/server'
import {
    getStudioDayOfWeek,
    resolveStudioTimeZone,
    wallClockToUtc,
} from '@/lib/studio-timezone'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

function parseTimeParts(time: string) {
    const [hours, minutes] = time.split(':').map(Number)
    return { hours, minutes }
}

export async function getAvailableSlots(
    braiderId: string,
    serviceId: string,
    dateKey: string,
    timeZone?: string,
) {
    const supabase = await createClient()

    const { data: braiderProfile } = await supabase
        .from('profiles')
        .select('address')
        .eq('profile_id', braiderId)
        .maybeSingle()

    const studioTimeZone = timeZone || resolveStudioTimeZone(braiderProfile?.address as { country?: string; division?: string } | null)
    const dayOfWeek = getStudioDayOfWeek(dateKey, studioTimeZone)

    const { data: service } = await supabase
        .from('services')
        .select('duration')
        .eq('id', serviceId)
        .single()

    if (!service) {
        return { slots: [] as string[], error: 'Service not found', studioTimeZone }
    }

    const { data: availability } = await supabase
        .from('availability')
        .select('start_time, end_time')
        .eq('braider_id', braiderId)
        .eq('day_of_week', dayOfWeek)
        .eq('is_available', true)

    if (!availability?.length) {
        return { slots: [] as string[], studioTimeZone }
    }

    const dayStartUtc = wallClockToUtc(dateKey, '00:00', studioTimeZone)
    const dayEndUtc = wallClockToUtc(dateKey, '23:59', studioTimeZone)

    const { data: appointments } = await supabase
        .from('appointments')
        .select('start_time, end_time')
        .eq('braider_id', braiderId)
        .not('status', 'eq', 'cancelled')
        .gte('start_time', dayStartUtc.toISOString())
        .lte('start_time', dayEndUtc.toISOString())

    const durationMs = service.duration * 60_000
    const slots: string[] = []

    for (const window of availability) {
        const { hours: startH, minutes: startM } = parseTimeParts(window.start_time)
        const { hours: endH, minutes: endM } = parseTimeParts(window.end_time)

        const startMinutes = startH * 60 + startM
        const endMinutes = endH * 60 + endM
        let cursorMinutes = startMinutes

        while (cursorMinutes + service.duration <= endMinutes) {
            const hours = Math.floor(cursorMinutes / 60)
            const minutes = cursorMinutes % 60
            const slotLabel = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
            const slotStart = wallClockToUtc(dateKey, slotLabel, studioTimeZone)
            const slotEnd = new Date(slotStart.getTime() + durationMs)
            const overlaps = (appointments ?? []).some((appointment) => {
                const appointmentStart = new Date(appointment.start_time).getTime()
                const appointmentEnd = new Date(appointment.end_time).getTime()
                return slotStart.getTime() < appointmentEnd && slotEnd.getTime() > appointmentStart
            })

            if (!overlaps && slotStart.getTime() > Date.now()) {
                slots.push(slotLabel)
            }

            cursorMinutes += 30
        }
    }

    return { slots, studioTimeZone }
}

export async function createAppointment(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Please log in to book an appointment.' }
    }

    const braiderId = formData.get('braiderId') as string
    const serviceId = formData.get('serviceId') as string
    const startTime = formData.get('startTime') as string

    const { data: customerProfile } = await supabase
        .from('profiles')
        .select('profile_id, full_name')
        .eq('user_id', user.id)
        .eq('user_type', 'customer')
        .single()

    if (!customerProfile) {
        return { error: 'Customer profile not found. Please complete signup as a customer first.' }
    }

    const [{ data: service }, { data: braiderProfile }] = await Promise.all([
        supabase.from('services').select('*').eq('id', serviceId).single(),
        supabase.from('profiles').select('deposit_percentage, business_name, full_name, address').eq('profile_id', braiderId).single(),
    ])

    if (!service) return { error: 'Service not found' }

    const start = new Date(startTime)
    const end = new Date(start.getTime() + service.duration * 60000)
    const depositPercentage = braiderProfile?.deposit_percentage ?? 25
    const depositAmount = Number(service.price) * (depositPercentage / 100)
    const braiderName = braiderProfile?.business_name || braiderProfile?.full_name || 'your braider'
    const stripeEnabled = isStripeEnabled()
    const email = user.email

    const { data: appointment, error } = await supabase
        .from('appointments')
        .insert([
            {
                client_id: customerProfile.profile_id,
                client_name: customerProfile.full_name,
                client_email: email,
                braider_id: braiderId,
                service_id: serviceId,
                start_time: start.toISOString(),
                end_time: end.toISOString(),
                total_price: service.price,
                deposit_amount: depositAmount,
                deposit_paid: false,
                status: 'pending',
            },
        ])
        .select()
        .single()

    if (error) return { error: error.message }

    await supabase.from('notifications').insert({
        user_id: braiderId,
        type: 'appointment',
        title: 'New booking request',
        message: `${customerProfile.full_name ?? 'A client'} booked ${service.name} on ${start.toLocaleDateString()}.`,
        related_appointment_id: appointment.id,
    })

    if (stripeEnabled && email) {
        const depositAmountCents = Math.max(50, Math.round(depositAmount * 100))
        const { session, error: checkoutError } = await createDepositCheckoutSession({
            appointmentId: appointment.id,
            braiderId,
            serviceId,
            customerEmail: email,
            serviceName: service.name,
            braiderName,
            depositAmountCents,
        })

        if (checkoutError || !session?.url) {
            await supabase.from('appointments').update({ status: 'cancelled' }).eq('id', appointment.id)
            return { error: checkoutError ?? 'Unable to start Stripe checkout.' }
        }

        await supabase
            .from('appointments')
            .update({ stripe_checkout_session_id: session.id })
            .eq('id', appointment.id)

        revalidatePath('/dashboard/braider')
        revalidatePath('/dashboard/customer')
        return { checkoutUrl: session.url, appointmentId: appointment.id }
    }

    revalidatePath('/dashboard/braider')
    revalidatePath('/dashboard/customer')

    redirect(`/book/${braiderId}/deposit?id=${appointment.id}`)
}

export async function completeDemoDeposit(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Please log in to pay your deposit.' }
    }

    const appointmentId = formData.get('appointmentId') as string
    const braiderId = formData.get('braiderId') as string

    if (!appointmentId || !braiderId) {
        return { error: 'Missing appointment details.' }
    }

    const { data: customerProfile } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', 'customer')
        .single()

    if (!customerProfile) {
        return { error: 'Customer profile not found.' }
    }

    const { data: appointment } = await supabase
        .from('appointments')
        .select('id, client_id, deposit_paid, deposit_amount, status, start_time, service:service_id(name), braider:braider_id(business_name, full_name)')
        .eq('id', appointmentId)
        .eq('braider_id', braiderId)
        .eq('client_id', customerProfile.profile_id)
        .maybeSingle()

    if (!appointment) {
        return { error: 'Appointment not found.' }
    }

    if (appointment.deposit_paid) {
        redirect(`/book/${braiderId}/confirm?id=${appointmentId}`)
    }

    const { error } = await supabase
        .from('appointments')
        .update({
            deposit_paid: true,
            status: 'confirmed',
        })
        .eq('id', appointmentId)

    if (error) {
        return { error: error.message }
    }

    const email = user.email
    if (email) {
        const braiderRecord = Array.isArray(appointment.braider) ? appointment.braider[0] : appointment.braider
        const serviceRecord = Array.isArray(appointment.service) ? appointment.service[0] : appointment.service
        await sendBookingConfirmationEmail({
            to: email,
            serviceName: serviceRecord?.name ?? 'Appointment',
            braiderName: braiderRecord?.business_name || braiderRecord?.full_name || 'your braider',
            startTime: new Date(appointment.start_time),
            depositAmount: Number(appointment.deposit_amount ?? 0),
            depositPaid: true,
        }).catch(() => undefined)
    }

    revalidatePath('/dashboard/braider')
    revalidatePath('/dashboard/customer')

    redirect(`/book/${braiderId}/confirm?id=${appointmentId}`)
}
