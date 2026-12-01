import { MarketingPageShell } from '@/components/marketing/MarketingPageShell'
import Link from 'next/link'

export default function SupportPage() {
    return (
        <MarketingPageShell
            title="Help & support"
            description="Questions about booking, deposits, or your braider dashboard?"
        >
            <p>
                This is a portfolio demo. For questions about the build, contact the developer through your{' '}
                <a
                    href="https://www.upwork.com/freelancers/~01b39c24cebae73e53"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#6950F3] hover:underline"
                >
                    Upwork profile for Zayed Khan
                </a>
                .
            </p>
            <p>
                For booking help, visit <Link href="/search" className="text-[#6950F3] hover:underline">search</Link> and use the AI booking assistant for style guidance.
            </p>
        </MarketingPageShell>
    )
}
