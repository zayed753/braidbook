'use client'

import {
    ArrowLeft,
    CalendarClock,
    CalendarDays,
    Check,
    ChevronRight,
    CircleDollarSign,
    Clock3,
    ExternalLink,
    MapPin,
    ReceiptText,
    WalletCards,
    type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'

export interface Profile {
    profile_id: string
    full_name: string
    email: string
    phone: string | null
    business_name: string | null
    bio: string | null
    website: string | null
    deposit_percentage: number
    avatar_url: string | null
    address?: {
        street?: string
        city?: string
        division?: string
        country?: string
    } | null
}

export interface SettingsPageProps {
    profile: Profile
    onSave: (data: FormData) => Promise<{ success: boolean; error?: string }>
}

export type RootView = 'home' | 'business-setup' | 'scheduling' | 'sales' | 'billing' | 'payments'
export type BusinessSubpage = 'business-details' | 'locations'
export type SchedulingSubpage =
    | 'time-calendar'
    | 'waitlist'
    | 'blocked-time-types'
    | 'resources'
    | 'cancellation-reasons'
    | 'appointment-statuses'
    | 'closed-periods'
    | 'online-bookings'
export type SalesSubpage = 'payment-methods' | 'pay-now' | 'tax-rates' | 'receipts' | 'tipping' | 'service-charges' | 'gift-cards'
export type BillingSubpage = 'billing-details' | 'payment-methods' | 'communication-balance' | 'invoices-and-fees' | 'subscriptions'
export type PaymentsSubpage = 'payment-policy' | 'card-terminals'

export interface BlockedTimeType {
    id: string
    name: string
    duration: string
    paymentState: 'Paid' | 'Unpaid'
    accent: string
}

export interface CancellationReason {
    id: string
    label: string
    locked?: boolean
}

export interface AppointmentStatus {
    id: string
    label: string
    accent: string
    locked?: boolean
    icon: 'booked' | 'confirmed' | 'arrived' | 'started' | 'completed' | 'canceled' | 'no-show'
}

export interface DetailItem {
    id: string
    label: string
    icon?: LucideIcon
}

export interface SalesPaymentMethod {
    id: string
    name: string
    kind: 'cash' | 'other'
    locked?: boolean
}

export interface TaxRateItem {
    id: string
    name: string
    rate: string
}

export interface ServiceChargeItem {
    id: string
    name: string
    amount: string
}

export interface ReceiptSettingsState {
    showClientMobileEmail: boolean
    showClientAddress: boolean
    receiptTitle: string
    customLine1: string
    customLine2: string
    receiptFooter: string
}

export interface BillingSetupState {
    cardHolder: string
    cardNumber: string
    expiryDate: string
    cvv: string
    accountType: string
    firstName: string
    lastName: string
    vatNumber: string
    address: string
}

export function DetailShell({
    title,
    subtitle,
    breadcrumb,
    onBack,
    children,
}: {
    title: string
    subtitle: string
    breadcrumb: string
    onBack: () => void
    children: ReactNode
}) {
    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-white/60">
                        <button
                            type="button"
                            onClick={onBack}
                            className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back
                        </button>
                        <div>{breadcrumb}</div>
                    </div>
                    <h1 className="text-[1.95rem] font-semibold tracking-tight text-white">{title}</h1>
                    <p className="mt-2 max-w-3xl text-[0.94rem] leading-6 text-white/58">{subtitle}</p>
                </div>
            </div>
            {children}
        </div>
    )
}

export function SidebarPanel({
    title,
    items,
    activeItem,
    onSelect,
    shortcuts,
}: {
    title: string
    items: DetailItem[]
    activeItem: string
    onSelect: (id: string) => void
    shortcuts?: string[]
}) {
    return (
        <aside className="rounded-[28px] border border-white/10 bg-[#151515] p-5">
            <div className="text-[1.55rem] font-semibold text-white">{title}</div>
            <div className="mt-4 space-y-1.5">
                {items.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelect(item.id)}
                        className={`w-full rounded-2xl px-4 py-2.5 text-left text-[0.95rem] transition-colors ${activeItem === item.id ? 'bg-[#28205c] text-white' : 'text-white/82 hover:bg-white/5 hover:text-white'}`}
                    >
                        <span className="flex items-center gap-3">
                            {item.icon && <item.icon className="h-4 w-4 shrink-0" />}
                            <span>{item.label}</span>
                        </span>
                    </button>
                ))}
            </div>
            {shortcuts && shortcuts.length > 0 && (
                <div className="mt-6 border-t border-white/10 pt-6">
                    <div className="mb-3 text-[1.2rem] font-semibold text-white">Shortcuts</div>
                    <div className="space-y-2">
                        {shortcuts.map((shortcut) => (
                            <button
                                key={shortcut}
                                type="button"
                                className="flex w-full items-center justify-between rounded-2xl px-4 py-2.5 text-left text-[0.95rem] text-white/72 transition-colors hover:bg-white/5 hover:text-white"
                            >
                                {shortcut}
                                <ExternalLink className="h-4 w-4" />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </aside>
    )
}

export function SummaryCard({
    title,
    action,
    children,
}: {
    title: string
    action?: React.ReactNode
    children: React.ReactNode
}) {
    return (
        <section className="rounded-[28px] border border-white/10 bg-[#171717] p-5">
            <div className="flex items-start justify-between gap-4">
                <h2 className="text-[1.35rem] font-semibold text-white">{title}</h2>
                {action}
            </div>
            <div className="mt-5">{children}</div>
        </section>
    )
}

export function StatusIcon({ type }: { type: AppointmentStatus['icon'] }) {
    const common = 'h-5 w-5'

    switch (type) {
        case 'booked':
            return <CalendarDays className={common} />
        case 'confirmed':
            return <Check className={common} />
        case 'arrived':
            return <MapPin className={common} />
        case 'started':
            return <ChevronRight className={common} />
        case 'completed':
            return <ReceiptText className={common} />
        case 'canceled':
            return <CalendarClock className={common} />
        case 'no-show':
            return <Clock3 className={common} />
        default: {
            const _exhaustive: never = type
            return _exhaustive
        }
    }
}

export function SalesPaymentMethodIcon({ kind }: { kind: SalesPaymentMethod['kind'] }) {
    if (kind === 'cash') {
        return (
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#101010] text-[#31c100]">
                <CircleDollarSign className="h-6 w-6" />
            </div>
        )
    }

    return (
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#101010] text-[#8a76ff]">
            <WalletCards className="h-6 w-6" />
        </div>
    )
}
