import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { sendBookingConfirmationEmail } from '@/lib/email/booking-confirmation'
import { getStripeClient } from '@/lib/stripe/server'
import { createAdminClient } from '@/lib/supabase/admin'

export const runtime = 'nodejs'

async function finalizeDepositPayment(session: Stripe.Checkout.Session) {
    const appointmentId = session.metadata?.appointment_id
    if (!appointmentId) {
        return
    }

    const supabase = createAdminClient()

    const { data: appointment } = await supabase
        .from('appointments')
        .select('*, service:service_id(name), braider:braider_id(business_name, full_name)')
        .eq('id', appointmentId)
        .maybeSingle()

    if (!appointment || appointment.deposit_paid) {
        return
    }

    const paymentIntentId =
        typeof session.payment_intent === 'string'
            ? session.payment_intent
            : session.payment_intent?.id ?? null

    await supabase
        .from('appointments')
        .update({
            deposit_paid: true,
            status: 'confirmed',
            stripe_payment_intent_id: paymentIntentId,
        })
        .eq('id', appointmentId)

    await supabase.from('payments').insert({
        appointment_id: appointmentId,
        braider_id: appointment.braider_id,
        client_id: appointment.client_id,
        amount: appointment.deposit_amount,
        payment_type: 'deposit',
        payment_method: 'card',
        status: 'completed',
        stripe_payment_intent_id: paymentIntentId,
        transaction_reference: session.id,
    })

    const customerEmail = session.customer_details?.email ?? appointment.client_email
    const serviceName =
        (appointment.service as { name?: string } | null)?.name ?? 'your service'
    const braiderRecord = appointment.braider as { business_name?: string; full_name?: string } | null
    const braiderName = braiderRecord?.business_name || braiderRecord?.full_name || 'your braider'

    if (customerEmail) {
        await sendBookingConfirmationEmail({
            to: customerEmail,
            serviceName,
            braiderName,
            startTime: new Date(appointment.start_time),
            depositAmount: Number(appointment.deposit_amount),
            depositPaid: true,
        })
    }
}

export async function POST(request: Request) {
    const stripe = getStripeClient()
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

    if (!stripe || !webhookSecret) {
        return NextResponse.json({ error: 'Stripe webhook not configured' }, { status: 400 })
    }

    const signature = request.headers.get('stripe-signature')
    if (!signature) {
        return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
    }

    const payload = await request.text()

    let event: Stripe.Event
    try {
        event = stripe.webhooks.constructEvent(payload, signature, webhookSecret)
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Invalid signature'
        return NextResponse.json({ error: message }, { status: 400 })
    }

    if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.payment_status === 'paid') {
            await finalizeDepositPayment(session)
        }
    }

    return NextResponse.json({ received: true })
}
