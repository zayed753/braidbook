import { getResendClient, getResendFromAddress } from '@/lib/resend'

export type BookingConfirmationPayload = {
    to: string
    serviceName: string
    braiderName: string
    startTime: Date
    depositAmount: number
    depositPaid: boolean
}

export async function sendBookingConfirmationEmail(payload: BookingConfirmationPayload) {
    const resend = getResendClient()
    if (!resend) {
        console.info('[email] RESEND_API_KEY not set; skipping booking confirmation email')
        return { ok: true as const, skipped: true as const }
    }

    const { to, serviceName, braiderName, startTime, depositAmount, depositPaid } = payload
    const dateLabel = startTime.toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    })
    const timeLabel = startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const depositLine = depositPaid
        ? `<p><strong>Deposit paid:</strong> $${depositAmount.toFixed(2)}</p>`
        : `<p><strong>Deposit due:</strong> $${depositAmount.toFixed(2)}</p>`

    const { error } = await resend.emails.send({
        from: getResendFromAddress(),
        to,
        subject: 'Appointment confirmed — BraidBook',
        html: `
          <h1>Booking confirmed</h1>
          <p>Your appointment for <strong>${serviceName}</strong> with <strong>${braiderName}</strong> is confirmed.</p>
          <p><strong>Date:</strong> ${dateLabel}</p>
          <p><strong>Time:</strong> ${timeLabel}</p>
          ${depositLine}
          <p>Thank you for booking with BraidBook.</p>
        `,
    })

    if (error) {
        console.error('[email] Failed to send booking confirmation:', error)
        return { ok: false as const, skipped: false as const, error: error.message }
    }

    return { ok: true as const, skipped: false as const }
}
