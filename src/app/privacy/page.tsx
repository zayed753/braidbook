import { MarketingPageShell } from '@/components/marketing/MarketingPageShell'

export default function PrivacyPage() {
    return (
        <MarketingPageShell
            title="Privacy policy"
            description="How BraidBook handles account and booking data in this demo deployment."
        >
            <p>
                Account data is stored in Supabase (email, profile, appointments). Payments are processed by Stripe in test mode; card data never touches BraidBook servers.
            </p>
            <p>
                Transactional emails are sent through Resend when configured. Analytics are limited to hosting logs on Vercel.
            </p>
            <p>This policy describes the demo portfolio build — update before production launch.</p>
        </MarketingPageShell>
    )
}
