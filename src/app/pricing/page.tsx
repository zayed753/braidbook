import { MarketingPageShell } from '@/components/marketing/MarketingPageShell'

export default function PricingPage() {
    return (
        <MarketingPageShell
            title="Pricing"
            description="BraidBook for braiders starts with a 14-day trial. Customers always book for free."
        >
            <p>
                <strong>BraidBook for professionals:</strong> calendar, online booking, deposits via Stripe, and client messaging — from $29/mo after trial (portfolio demo pricing).
            </p>
            <p>
                <strong>For clients:</strong> search, book, and pay deposits with no subscription.
            </p>
            <p>
                Ready to explore? Use <strong>Try demo braider</strong> on the homepage or sign up as a professional.
            </p>
        </MarketingPageShell>
    )
}
