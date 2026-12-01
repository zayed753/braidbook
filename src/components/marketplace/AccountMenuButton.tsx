'use client'

import Link from 'next/link'
import { ChevronDown, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { MarketplaceViewer } from '@/lib/marketplace'
import { createClient } from '@/lib/supabase/client'

export default function AccountMenuButton({ viewer }: { viewer: MarketplaceViewer }) {
    const [open, setOpen] = useState(false)
    const [isSigningOut, setIsSigningOut] = useState(false)
    const containerRef = useRef<HTMLDivElement | null>(null)
    const router = useRouter()

    useEffect(() => {
        function handlePointerDown(event: MouseEvent) {
            if (!containerRef.current?.contains(event.target as Node)) {
                setOpen(false)
            }
        }

        window.addEventListener('mousedown', handlePointerDown)
        return () => window.removeEventListener('mousedown', handlePointerDown)
    }, [])

    async function handleSignOut() {
        if (isSigningOut) return

        setIsSigningOut(true)
        setOpen(false)

        const supabase = createClient()
        await supabase.auth.signOut()
        router.replace('/search')
        router.refresh()
    }

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                className="flex h-12 items-center gap-3 rounded-full border border-[#d9d4cf] bg-white pl-1 pr-4 text-[#141414] shadow-[0_6px_14px_rgba(20,20,20,0.05)]"
            >
                <span className={`flex h-10 w-10 items-center justify-center rounded-full text-[16px] font-bold ${viewer.isLoggedIn ? 'bg-[#f97316] text-white' : 'bg-[#f4f3f1] text-[#141414]'}`}>
                    {viewer.isLoggedIn ? (
                        viewer.initials
                    ) : (
                        <User className="h-4.5 w-4.5" />
                    )}
                </span>
                <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {open ? (
                <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-55 rounded-[20px] border border-[#e8e3dc] bg-white p-2 shadow-[0_18px_42px_rgba(20,20,20,0.12)]">
                    {viewer.isLoggedIn ? (
                        <>
                            <div className="px-4 py-3">
                                <p className="text-[15px] font-semibold text-[#141414]">{viewer.displayName || 'Signed in'}</p>
                                <p className="mt-1 text-[13px] text-[#65615b]">{viewer.email}</p>
                            </div>
                            {viewer.dashboardHref ? (
                                <Link href={viewer.dashboardHref} className="block rounded-[14px] px-4 py-3 text-[15px] font-medium text-[#141414] hover:bg-[#f7f4ef]">
                                    {viewer.userType === 'customer' ? 'My bookings' : 'Dashboard'}
                                </Link>
                            ) : null}
                            <button
                                type="button"
                                onClick={handleSignOut}
                                className="block w-full rounded-[14px] px-4 py-3 text-left text-[15px] font-medium text-[#141414] hover:bg-[#f7f4ef]"
                            >
                                {isSigningOut ? 'Signing out...' : 'Sign out'}
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/demo/customer" className="block rounded-[14px] px-4 py-3 text-[15px] font-medium text-[#141414] hover:bg-[#f7f4ef]">
                                Demo customer
                            </Link>
                            <Link href="/demo/seller" className="block rounded-[14px] px-4 py-3 text-[15px] font-medium text-[#141414] hover:bg-[#f7f4ef]">
                                Demo seller
                            </Link>
                            <Link href="/demo" className="block rounded-[14px] px-4 py-3 text-[15px] font-medium text-[#141414] hover:bg-[#f7f4ef]">
                                Try the demo
                            </Link>
                        </>
                    )}
                </div>
            ) : null}
        </div>
    )
}