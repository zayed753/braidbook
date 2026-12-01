import Link from 'next/link'
import type { ReactNode } from 'react'

type MarketingPageProps = {
    title: string
    description: string
    children?: ReactNode
}

export function MarketingPageShell({ title, description, children }: MarketingPageProps) {
    return (
        <div className="min-h-screen bg-[#faf8f5] text-[#141414]">
            <header className="border-b border-[#ece7e1] bg-white px-6 py-5">
                <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
                    <Link href="/" className="text-lg font-black tracking-tight">
                        BraidBook
                    </Link>
                    <Link href="/search" className="text-sm font-semibold text-[#6950F3] hover:underline">
                        Find braiders
                    </Link>
                </div>
            </header>
            <main className="mx-auto max-w-3xl px-6 py-12">
                <h1 className="text-4xl font-black tracking-tight">{title}</h1>
                <p className="mt-4 text-lg text-[#65615b]">{description}</p>
                {children ? <div className="mt-8 space-y-4 text-[15px] leading-7 text-[#2a2725]">{children}</div> : null}
            </main>
        </div>
    )
}
