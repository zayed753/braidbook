import { MarketingPageShell } from '@/components/marketing/MarketingPageShell'

export default function TermsPage() {
    return (
        <MarketingPageShell
            title="Terms of service"
            description="Demo terms for the BraidBook portfolio application."
        >
            <p>
                Bookings require accurate contact information. Deposits are non-refundable within 24 hours of the appointment unless the braider agrees otherwise.
            </p>
            <p>Braiders are independent professionals; BraidBook provides scheduling software, not salon services.</p>
        </MarketingPageShell>
    )
}
