import Stripe from 'stripe'
import { getSiteUrl } from '@/lib/site-url'

let stripeClient: Stripe | null | undefined

export function getStripeClient(): Stripe | null {
    if (stripeClient !== undefined) {
        return stripeClient
    }

    const secretKey = process.env.STRIPE_SECRET_KEY
    if (!secretKey) {
        stripeClient = null
        return stripeClient
    }

    stripeClient = new Stripe(secretKey, {
        typescript: true,
    })
    return stripeClient
}

export function isStripeEnabled() {
    return Boolean(process.env.STRIPE_SECRET_KEY)
}

export type DepositCheckoutParams = {
    appointmentId: string
    braiderId: string
    serviceId: string
    customerEmail: string
    serviceName: string
    braiderName: string
    depositAmountCents: number
}

export async function createDepositCheckoutSession(params: DepositCheckoutParams) {
    const stripe = getStripeClient()
    if (!stripe) {
        return { error: 'Stripe is not configured' as const }
    }

    const siteUrl = getSiteUrl()
    const { appointmentId, braiderId, serviceId, customerEmail, serviceName, braiderName, depositAmountCents } = params

    const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        customer_email: customerEmail,
        line_items: [
            {
                quantity: 1,
                price_data: {
                    currency: 'usd',
                    unit_amount: depositAmountCents,
                    product_data: {
                        name: `${serviceName} deposit`,
                        description: `Booking deposit with ${braiderName}`,
                    },
                },
            },
        ],
        metadata: {
            appointment_id: appointmentId,
            braider_id: braiderId,
            payment_type: 'deposit',
        },
        success_url: `${siteUrl}/book/${braiderId}/confirm?id=${appointmentId}&paid=1`,
        cancel_url: `${siteUrl}/book/${braiderId}/select-time?service=${serviceId}`,
    })

    return { session }
}
