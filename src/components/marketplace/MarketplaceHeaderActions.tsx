'use client'

import Link from 'next/link'
import type { MarketplaceViewer } from '@/lib/marketplace'
import AccountMenuButton from './AccountMenuButton'
import DemoEntryButtons from '@/components/demo/DemoEntryButtons'

type MarketplaceHeaderActionsProps = {
    viewer: MarketplaceViewer
    compact?: boolean
}

export default function MarketplaceHeaderActions({ viewer, compact = false }: MarketplaceHeaderActionsProps) {
    if (viewer.isLoggedIn) {
        return (
            <div className="flex items-center gap-3">
                {viewer.dashboardHref ? (
                    <Link
                        href={viewer.dashboardHref}
                        className={`hidden rounded-full border border-[#d9d4cf] bg-white font-semibold text-[#141414] shadow-[0_6px_14px_rgba(20,20,20,0.05)] transition hover:bg-[#faf8f5] sm:inline-flex ${compact ? 'px-4 py-2.5 text-[13px]' : 'px-5 py-3 text-[14px]'}`}
                    >
                        {viewer.userType === 'customer' ? 'My bookings' : 'Dashboard'}
                    </Link>
                ) : null}
                <AccountMenuButton viewer={viewer} />
            </div>
        )
    }

    return (
        <div className="flex items-center gap-2 sm:gap-3">
            <Link
                href="/login?type=customer"
                className={`hidden rounded-full border border-[#d9d4cf] bg-white font-semibold text-[#141414] transition hover:bg-[#faf8f5] sm:inline-flex ${compact ? 'px-4 py-2.5 text-[13px]' : 'px-5 py-3 text-[14px]'}`}
            >
                Log in
            </Link>
            <DemoEntryButtons compact={compact} />
        </div>
    )
}
