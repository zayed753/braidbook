import { Resend } from 'resend'

export function getResendClient(): Resend | null {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
        return null
    }
    return new Resend(apiKey)
}

export function getResendFromAddress(): string {
    return process.env.RESEND_FROM_EMAIL ?? 'BraidBook <onboarding@resend.dev>'
}
