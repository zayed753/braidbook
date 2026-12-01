'use client'

import { useMemo, useState } from 'react'
import {
    ArrowLeft,
    Building2,
    CalendarClock,
    CalendarDays,
    Check,
    ChevronDown,
    ChevronRight,
    CircleDollarSign,
    Clock3,
    CreditCard,
    ExternalLink,
    FileText,
    Landmark,
    Loader2,
    Lock,
    MapPin,
    MessageCircle,
    ReceiptText,
    Save,
    Ticket,
    type LucideIcon,
    WalletCards,
} from 'lucide-react'

import { toast } from 'sonner'
import {
    DetailShell,
    SidebarPanel,
    SummaryCard,
    StatusIcon,
    SalesPaymentMethodIcon,
    type Profile,
    type SettingsPageProps,
    type RootView,
    type BusinessSubpage,
    type SchedulingSubpage,
    type SalesSubpage,
    type BillingSubpage,
    type PaymentsSubpage,
    type BlockedTimeType,
    type CancellationReason,
    type AppointmentStatus,
    type DetailItem,
    type SalesPaymentMethod,
    type BillingSetupState,
    type TaxRateItem,
    type ServiceChargeItem,
    type ReceiptSettingsState,
} from './settings/SettingsUiParts'

export default function SettingsPage({ profile, onSave }: SettingsPageProps) {
    const [workspaceProfile, setWorkspaceProfile] = useState(profile)
    const [view, setView] = useState<RootView>('home')
    const [businessSubpage, setBusinessSubpage] = useState<BusinessSubpage>('business-details')
    const [schedulingSubpage, setSchedulingSubpage] = useState<SchedulingSubpage>('time-calendar')
    const [salesSubpage, setSalesSubpage] = useState<SalesSubpage>('payment-methods')
    const [billingSubpage, setBillingSubpage] = useState<BillingSubpage>('billing-details')
    const [paymentsSubpage, setPaymentsSubpage] = useState<PaymentsSubpage>('payment-policy')
    const [businessEditOpen, setBusinessEditOpen] = useState(false)
    const [paymentEditOpen, setPaymentEditOpen] = useState(false)
    const [loadingState, setLoadingState] = useState<'business' | 'deposit' | null>(null)
    const [savedMessage, setSavedMessage] = useState<string | null>(null)
    const [salesPaymentMethods, setSalesPaymentMethods] = useState<SalesPaymentMethod[]>([
        { id: 'cash', name: 'Cash', kind: 'cash', locked: true },
        { id: 'other', name: 'Other', kind: 'other' },
    ])
    const [taxRates, setTaxRates] = useState<TaxRateItem[]>([])
    const [receiptSettings, setReceiptSettings] = useState<ReceiptSettingsState>({
        showClientMobileEmail: true,
        showClientAddress: true,
        receiptTitle: 'Sale',
        customLine1: 'Add',
        customLine2: 'Add',
        receiptFooter: 'Add',
    })
    const [tippingEnabled, setTippingEnabled] = useState(true)
    const [tippingValues, setTippingValues] = useState('10% • 18% • 25%')
    const [tipCalculation, setTipCalculation] = useState('All items included')
    const [serviceCharges, setServiceCharges] = useState<ServiceChargeItem[]>([])
    const [giftCardsActive, setGiftCardsActive] = useState(false)
    const [billingSetupOpen, setBillingSetupOpen] = useState(false)
    const [billingConfigured, setBillingConfigured] = useState(false)
    const [billingSetup, setBillingSetup] = useState<BillingSetupState>({
        cardHolder: profile.full_name || '',
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        accountType: 'Sole trader / Freelancer',
        firstName: '',
        lastName: '',
        vatNumber: '',
        address: '',
    })
    const [communicationAutoTopUp, setCommunicationAutoTopUp] = useState(false)
    const [cardTerminals, setCardTerminals] = useState<Array<{ id: string; name: string; status: string }>>([])
    const [blockedTimeTypes, setBlockedTimeTypes] = useState<BlockedTimeType[]>([
        { id: 'lunch', name: 'Lunch', duration: '30 min', paymentState: 'Unpaid', accent: '#f2c94c' },
        { id: 'training', name: 'Training', duration: '1 hr', paymentState: 'Paid', accent: '#61d36f' },
        { id: 'meeting', name: 'Meeting', duration: '1 hr', paymentState: 'Paid', accent: '#7db4ff' },
    ])
    const [cancellationReasons, setCancellationReasons] = useState<CancellationReason[]>([
        { id: 'duplicate', label: 'Duplicate appointment' },
        { id: 'mistake', label: 'Appointment made by mistake', locked: true },
        { id: 'client-unavailable', label: 'Client not available' },
    ])
    const [appointmentStatuses, setAppointmentStatuses] = useState<AppointmentStatus[]>([
        { id: 'booked', label: 'Booked', accent: '#3b82f6', locked: true, icon: 'booked' },
        { id: 'confirmed', label: 'Confirmed', accent: '#7c3aed', locked: true, icon: 'confirmed' },
        { id: 'arrived', label: 'Arrived', accent: '#f4a641', icon: 'arrived' },
        { id: 'started', label: 'Started', accent: '#79db67', icon: 'started' },
        { id: 'completed', label: 'Completed', accent: '#e5e7eb', locked: true, icon: 'completed' },
        { id: 'canceled', label: 'Canceled', accent: '#ff4d73', locked: true, icon: 'canceled' },
        { id: 'no-show', label: 'No-show', accent: '#ff4d73', locked: true, icon: 'no-show' },
    ])
    const [closedPeriods, setClosedPeriods] = useState<Array<{ id: string; label: string; dates: string }>>([])

    const workspaceName = workspaceProfile.business_name || workspaceProfile.full_name || 'Your workspace'
    const businessAddress = useMemo(() => {
        const address = workspaceProfile.address as {
            street?: string
            city?: string
            division?: string
            country?: string
        } | null | undefined

        if (!address) {
            return '124 Atlantic Ave, Brooklyn, NY, USA'
        }

        return [address.street, address.city, address.division, address.country].filter(Boolean).join(', ')
    }, [workspaceProfile.address])
    const businessTimezone = (workspaceProfile.address as { country?: string } | null | undefined)?.country === 'USA'
        ? '(GMT -05:00) Eastern Time (US & Canada)'
        : '(GMT -05:00) Eastern Time (US & Canada)'

    const homeCards = useMemo(() => ([
        { id: 'business-setup', label: 'Business setup', description: 'Customize business details and manage locations.', icon: Building2 },
        { id: 'scheduling', label: 'Scheduling', description: 'Set your availability, manage bookable resources and online booking preferences.', icon: CalendarDays },
        { id: 'sales', label: 'Sales', description: 'Configure payment methods, taxes, receipts, service charges and gift cards.', icon: WalletCards },
        { id: 'billing', label: 'Billing', description: 'Manage invoices, text messages, add-ons and billing.', icon: CreditCard },
        { id: 'payments', label: 'Payments', description: 'Configure payment methods, terminals and your payment policy.', icon: CreditCard },
    ]) as const, [])

    const businessItems: DetailItem[] = [
        { id: 'business-details', label: 'Business details' },
        { id: 'locations', label: 'Locations' },
    ]

    const schedulingItems: DetailItem[] = [
        { id: 'time-calendar', label: 'Time and calendar' },
        { id: 'waitlist', label: 'Waitlist' },
        { id: 'blocked-time-types', label: 'Blocked time types' },
        { id: 'resources', label: 'Resources' },
        { id: 'cancellation-reasons', label: 'Cancellation reasons' },
        { id: 'appointment-statuses', label: 'Appointment statuses' },
        { id: 'closed-periods', label: 'Closed periods' },
        { id: 'online-bookings', label: 'Online bookings' },
    ]
    const salesItems: DetailItem[] = [
        { id: 'payment-methods', label: 'Payment methods' },
        { id: 'pay-now', label: 'Pay now' },
        { id: 'tax-rates', label: 'Tax rates' },
        { id: 'receipts', label: 'Receipts' },
        { id: 'tipping', label: 'Tipping' },
        { id: 'service-charges', label: 'Service charges' },
        { id: 'gift-cards', label: 'Gift cards' },
    ]
    const billingItems: DetailItem[] = [
        { id: 'billing-details', label: 'Billing details', icon: Landmark },
        { id: 'payment-methods', label: 'Payment methods', icon: WalletCards },
        { id: 'communication-balance', label: 'Communication balance', icon: MessageCircle },
        { id: 'invoices-and-fees', label: 'Invoices and fees', icon: FileText },
        { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
    ]
    const paymentsItems: DetailItem[] = [
        { id: 'payment-policy', label: 'Payment policy' },
        { id: 'card-terminals', label: 'Card terminals' },
    ]

    const showSavedMessage = (message: string) => {
        toast.success(message)
        setSavedMessage(message)
        setTimeout(() => setSavedMessage(null), 3000)
    }

    const updateBillingField = (field: keyof BillingSetupState, value: string) => {
        setBillingSetup((current) => ({ ...current, [field]: value }))
    }

    const handleBillingSetupSave = () => {
        setBillingConfigured(true)
        setBillingSetupOpen(false)
        showSavedMessage('Billing setup saved')
    }

    const maskedCardNumber = billingSetup.cardNumber.trim()
        ? `•••• ${billingSetup.cardNumber.trim().slice(-4) || '0000'}`
        : '•••• 0000'

    async function handleBusinessSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setLoadingState('business')

        const formData = new FormData(event.currentTarget)
        const result = await onSave(formData)

        if (result.success) {
            setWorkspaceProfile((current) => ({
                ...current,
                full_name: String(formData.get('full_name') || current.full_name || ''),
                business_name: String(formData.get('business_name') || current.business_name || ''),
                phone: String(formData.get('phone') || current.phone || '') || null,
                website: String(formData.get('website') || current.website || '') || null,
                bio: String(formData.get('bio') || current.bio || '') || null,
            }))
            setBusinessEditOpen(false)
            showSavedMessage('Business details saved')
        } else {
            toast.error(result.error ?? 'Could not save settings')
        }

        setLoadingState(null)
    }

    async function handleDepositSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setLoadingState('deposit')

        const formData = new FormData(event.currentTarget)
        const result = await onSave(formData)

        if (result.success) {
            setWorkspaceProfile((current) => ({
                ...current,
                deposit_percentage: Number(formData.get('deposit_percentage') || current.deposit_percentage || 0),
            }))
            setPaymentEditOpen(false)
            showSavedMessage('Payment policy saved')
        } else {
            toast.error(result.error ?? 'Could not save settings')
        }

        setLoadingState(null)
    }

    const renderBusinessDetails = () => {
        if (businessEditOpen) {
            return (
                <SummaryCard
                    title="Business info"
                    action={
                        <button
                            type="button"
                            onClick={() => setBusinessEditOpen(false)}
                            className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5"
                        >
                            Cancel
                        </button>
                    }
                >
                    <form onSubmit={handleBusinessSubmit} className="space-y-5">
                        <div className="grid gap-4 md:grid-cols-2">
                            <label className="block">
                                <span className="mb-2 block text-sm text-white/65">Full name</span>
                                <input name="full_name" defaultValue={workspaceProfile.full_name || ''} className="w-full rounded-2xl border border-white/10 bg-[#101010] px-4 py-2.5 outline-none" />
                            </label>
                            <label className="block">
                                <span className="mb-2 block text-sm text-white/65">Business name</span>
                                <input name="business_name" defaultValue={workspaceProfile.business_name || ''} className="w-full rounded-2xl border border-white/10 bg-[#101010] px-4 py-2.5 outline-none" />
                            </label>
                            <label className="block">
                                <span className="mb-2 block text-sm text-white/65">Phone number</span>
                                <input name="phone" defaultValue={workspaceProfile.phone || ''} className="w-full rounded-2xl border border-white/10 bg-[#101010] px-4 py-2.5 outline-none" />
                            </label>
                            <label className="block">
                                <span className="mb-2 block text-sm text-white/65">Website</span>
                                <input name="website" defaultValue={workspaceProfile.website || ''} className="w-full rounded-2xl border border-white/10 bg-[#101010] px-4 py-2.5 outline-none" />
                            </label>
                            <label className="block md:col-span-2">
                                <span className="mb-2 block text-sm text-white/65">Bio</span>
                                <textarea name="bio" rows={4} defaultValue={workspaceProfile.bio || ''} className="w-full rounded-2xl border border-white/10 bg-[#101010] px-4 py-2.5 outline-none" />
                            </label>
                        </div>
                        <div className="flex items-center justify-end gap-4 border-t border-white/10 pt-5">
                            {savedMessage && <span className="text-sm text-emerald-400">{savedMessage}</span>}
                            <button
                                type="submit"
                                disabled={loadingState === 'business'}
                                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-white/90 disabled:opacity-50"
                            >
                                {loadingState === 'business' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                Save changes
                            </button>
                        </div>
                    </form>
                </SummaryCard>
            )
        }

        return (
            <SummaryCard
                title="Business info"
                action={
                    <button
                        type="button"
                        onClick={() => setBusinessEditOpen(true)}
                        className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5"
                    >
                        Edit
                    </button>
                }
            >
                <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-4 text-white/82">
                        <div>
                            <div className="text-sm uppercase tracking-[0.22em] text-white/35">Business name</div>
                            <div className="mt-1.5 text-[1rem] text-white">{workspaceName}</div>
                        </div>
                        <div>
                            <div className="text-sm uppercase tracking-[0.22em] text-white/35">Currency</div>
                            <div className="mt-1.5 text-[1rem] text-white">USD</div>
                        </div>
                        <div>
                            <div className="text-sm uppercase tracking-[0.22em] text-white/35">Team default language</div>
                            <div className="mt-1.5 text-[1rem] text-white">US English (US)</div>
                        </div>
                    </div>
                    <div className="space-y-4 text-white/82">
                        <div>
                            <div className="text-sm uppercase tracking-[0.22em] text-white/35">Country</div>
                            <div className="mt-1.5 text-[1rem] text-white">Bangladesh</div>
                        </div>
                        <div>
                            <div className="text-sm uppercase tracking-[0.22em] text-white/35">Tax calculation</div>
                            <div className="mt-1.5 text-[1rem] text-white">Retail prices include tax</div>
                        </div>
                        <div>
                            <div className="text-sm uppercase tracking-[0.22em] text-white/35">Client default language</div>
                            <div className="mt-1.5 text-[1rem] text-white">US English (US)</div>
                        </div>
                    </div>
                </div>
                <div className="mt-5 border-t border-white/10 pt-5">
                    <div className="text-[1.25rem] font-semibold text-white">External links</div>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <div className="rounded-3xl border border-white/10 bg-[#101010] p-5 transition-colors hover:bg-[#131313]">
                            <div className="text-xs uppercase tracking-[0.18em] text-white/40">Website</div>
                            <div className="mt-2 text-[0.95rem] text-white">{workspaceProfile.website || 'Not added yet'}</div>
                        </div>
                        <div className="rounded-3xl border border-white/10 bg-[#101010] p-5 transition-colors hover:bg-[#131313]">
                            <div className="text-xs uppercase tracking-[0.18em] text-white/40">Bio</div>
                            <div className="mt-2 text-[0.95rem] text-white">{workspaceProfile.bio || 'No business bio added yet.'}</div>
                        </div>
                    </div>
                </div>
            </SummaryCard>
        )
    }

    const renderLocations = () => (
        <div className="space-y-6">
            <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(135deg,#6257ff_0%,#6f8cff_100%)] p-6 text-white">
                <div className="grid gap-6 lg:grid-cols-[1.6fr_0.8fr] lg:items-center">
                    <div>
                        <h2 className="text-[1.4rem] font-semibold">Get your business online</h2>
                        <p className="mt-3 max-w-3xl text-[0.92rem] leading-6 text-white/88">Increase your bookings by listing your business online and allow your clients to book with you directly through your website and social pages.</p>
                        <button type="button" className="mt-6 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5">Enable online listing</button>
                    </div>
                    <div className="rounded-3xl border border-white/20 bg-black/15 p-4 text-right text-sm text-white/80">
                        <div className="text-base font-medium">Primary location</div>
                        <div className="mt-2">{workspaceName}</div>
                        <div className="mt-1">{(workspaceProfile.address as { city?: string } | null | undefined)?.city || 'Brooklyn'}</div>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
                <SummaryCard title="Contact details" action={<button type="button" className="text-sm text-[#8a76ff] transition-colors hover:text-[#a699ff]">Edit</button>}>
                    <div className="space-y-4 text-[0.95rem] text-white/85">
                        <div>
                            <div className="text-base text-white/50">Location email address</div>
                            <div className="mt-2">{workspaceProfile.email}</div>
                        </div>
                        <div>
                            <div className="text-base text-white/50">Phone number</div>
                            <div className="mt-2">{workspaceProfile.phone || 'Not added yet'}</div>
                        </div>
                        <div>
                            <div className="text-base text-white/50">Website</div>
                            <div className="mt-2">{workspaceProfile.website || 'Not added yet'}</div>
                        </div>
                    </div>
                </SummaryCard>

                <SummaryCard title="Business types" action={<button type="button" className="text-sm text-[#8a76ff] transition-colors hover:text-[#a699ff]">Edit</button>}>
                    <div className="space-y-4 text-[0.95rem] text-white/85">
                        <div>
                            <div className="text-base text-white/50">Main</div>
                            <div className="mt-2">Hair Salon</div>
                        </div>
                        <div>
                            <div className="text-base text-white/50">Specialty</div>
                            <div className="mt-2">Braids and protective styling</div>
                        </div>
                    </div>
                </SummaryCard>
            </div>

            <SummaryCard title="Location" action={<button type="button" className="text-sm text-[#8a76ff] transition-colors hover:text-[#a699ff]">Edit</button>}>
                <div className="text-[0.95rem] text-white/85">
                    <div className="text-sm text-white/50">Business address</div>
                    <div className="mt-2">{businessAddress}</div>
                </div>
                <div className="mt-5 overflow-hidden rounded-3xl border border-white/10 bg-[#e8edf4]">
                    <div className="relative h-72 w-full overflow-hidden bg-[linear-gradient(90deg,rgba(77,124,182,0.24)_0%,rgba(255,255,255,0)_4%),linear-gradient(rgba(255,255,255,0)_0%,rgba(77,124,182,0.24)_100%)]">
                        <div className="absolute inset-0 opacity-45" style={{ backgroundImage: 'linear-gradient(#cfd8e3 1px, transparent 1px), linear-gradient(90deg, #cfd8e3 1px, transparent 1px)', backgroundSize: '42px 42px' }} />
                        <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-[#181818] px-4 py-2 text-sm text-white shadow-lg">
                            <MapPin className="h-4 w-4 text-[#8a76ff]" />
                            {workspaceName}
                        </div>
                    </div>
                </div>
            </SummaryCard>

            <SummaryCard title="Opening hours" action={<button type="button" className="text-sm text-[#8a76ff] transition-colors hover:text-[#a699ff]">Edit</button>}>
                <p className="max-w-4xl text-[0.92rem] leading-6 text-white/60">Opening hours for this location are the default working hours for your team and will be visible to your clients.</p>
                <div className="mt-6 grid gap-3 lg:grid-cols-7">
                    {[
                        { day: 'Monday', hours: '10:00 - 19:00', active: true },
                        { day: 'Tuesday', hours: '10:00 - 19:00', active: true },
                        { day: 'Wednesday', hours: '10:00 - 19:00', active: true },
                        { day: 'Thursday', hours: '10:00 - 19:00', active: true },
                        { day: 'Friday', hours: '10:00 - 19:00', active: true },
                        { day: 'Saturday', hours: '10:00 - 17:00', active: true },
                        { day: 'Sunday', hours: 'Closed', active: false },
                    ].map((item) => (
                        <div key={item.day} className="overflow-hidden rounded-[22px] border border-white/10 bg-[#101010] text-center transition-colors hover:border-white/20">
                            <div className={`px-3 py-2.5 text-[0.92rem] ${item.active ? 'bg-[#28205c] text-white' : 'bg-white/10 text-white/72'}`}>{item.day}</div>
                            <div className="px-3 py-3.5 text-[0.92rem] leading-6 text-white/82">{item.hours.replace(' - ', ' - ')}</div>
                        </div>
                    ))}
                </div>
            </SummaryCard>

            <SummaryCard title="Billing profile" action={<button type="button" className="text-sm text-[#8a76ff] transition-colors hover:text-[#a699ff]">Manage</button>}>
                <div className="space-y-2 text-[0.95rem] text-white/85">
                    <div className="font-medium">{workspaceName}</div>
                    <div>{workspaceProfile.email}</div>
                    <div>{businessAddress}</div>
                </div>
            </SummaryCard>

            <div className="grid gap-6 xl:grid-cols-2">
                <SummaryCard title="Billing details for client sale" action={<button type="button" className="text-sm text-[#8a76ff] transition-colors hover:text-[#a699ff]">Edit</button>}>
                    <p className="text-[0.92rem] leading-6 text-white/60">These details will appear on the client&apos;s sale receipt for sales from this location.</p>
                    <div className="mt-5 text-[1rem] text-white/85">Company details</div>
                    <div className="mt-2 text-[1.15rem] text-white">{workspaceName}</div>
                </SummaryCard>

                <SummaryCard title="Tax defaults" action={<button type="button" className="text-sm text-[#8a76ff] transition-colors hover:text-[#a699ff]">Edit</button>}>
                    <p className="text-[0.92rem] leading-6 text-white/60">Location tax settings for services and products.</p>
                    <div className="mt-5 grid gap-5 md:grid-cols-2 text-[1rem] text-white/85">
                        <div>
                            <div className="text-base text-white/50">Services</div>
                            <div className="mt-2">No tax</div>
                        </div>
                        <div>
                            <div className="text-base text-white/50">Products</div>
                            <div className="mt-2">No tax</div>
                        </div>
                    </div>
                </SummaryCard>

                <SummaryCard title="Receipt sequencing" action={<button type="button" className="text-sm text-[#8a76ff] transition-colors hover:text-[#a699ff]">Edit</button>}>
                    <div className="space-y-5 text-[1rem] text-white/85">
                        <div>
                            <div className="text-base text-white/50">Receipt No. Prefix</div>
                            <div className="mt-2">-</div>
                        </div>
                        <div>
                            <div className="text-base text-white/50">Next receipt number</div>
                            <div className="mt-2">1</div>
                        </div>
                    </div>
                </SummaryCard>

                <SummaryCard title="Tipping" action={<button type="button" className="text-sm text-[#8a76ff] transition-colors hover:text-[#a699ff]">Edit</button>}>
                    <p className="text-[0.92rem] leading-6 text-white/60">Choose when to ask clients to tip and suggested values for online and in-store.</p>
                    <div className="mt-5 space-y-4 text-[1rem] text-white/85">
                        <div>
                            <div className="text-base text-white/50">Tipping options</div>
                            <div className="mt-2">All options enabled</div>
                        </div>
                        <div>
                            <div className="text-base text-white/50">Default values</div>
                            <div className="mt-2">10% • 18% • 25%</div>
                        </div>
                    </div>
                </SummaryCard>
            </div>
        </div>
    )

    const renderSchedulingContent = () => {
        if (schedulingSubpage === 'time-calendar') {
            return (
                <div className="space-y-6">
                    <SummaryCard title="Date and time settings" action={<button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Edit</button>}>
                        <div className="grid gap-6 md:grid-cols-2 text-[1rem] text-white/85">
                            <div>
                                <div className="text-base text-white/50">Time zone</div>
                                <div className="mt-2">{businessTimezone}</div>
                            </div>
                            <div>
                                <div className="text-base text-white/50">Time format</div>
                                <div className="mt-2">24 hours (e.g. 21:00)</div>
                            </div>
                            <div>
                                <div className="text-base text-white/50">First day of the week</div>
                                <div className="mt-2">Monday</div>
                            </div>
                        </div>
                        <div className="mt-5 rounded-3xl border border-white/10 bg-[#101010] p-4 text-[0.9rem] leading-6 text-white/72">Daylight savings changes will automatically apply based on your selected time zone.</div>
                    </SummaryCard>
                    <SummaryCard title="Calendar settings" action={<button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Edit</button>}>
                        <div className="grid gap-6 md:grid-cols-2 text-[1rem] text-white/85">
                            <div>
                                <div className="text-base text-white/50">Appointment color source</div>
                                <div className="mt-2">Category</div>
                            </div>
                            <div>
                                <div className="text-base text-white/50">Display processing time</div>
                                <div className="mt-2">Enabled</div>
                            </div>
                            <div>
                                <div className="text-base text-white/50">Display blocked time</div>
                                <div className="mt-2">Enabled</div>
                            </div>
                        </div>
                    </SummaryCard>
                </div>
            )
        }

        if (schedulingSubpage === 'waitlist') {
            return (
                <SummaryCard title="Settings" action={<button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Edit</button>}>
                    <div className="grid gap-7 md:grid-cols-2 text-[1rem] text-white/85">
                        <div>
                            <div className="text-base text-white/50">Waitlist type</div>
                            <div className="mt-2">Automatically book</div>
                        </div>
                        <div>
                            <div className="text-base text-white/50">Waitlist priority</div>
                            <div className="mt-2">First in line</div>
                        </div>
                        <div>
                            <div className="text-base text-white/50">Waitlist for online bookings</div>
                            <div className="mt-2">Active • Request any preferred time</div>
                        </div>
                    </div>
                    <div className="mt-6 border-t border-white/10 pt-6">
                        <div className="text-[1rem] text-white">Client notifications</div>
                        <div className="mt-2 text-[0.92rem] leading-6 text-white/60">Configure how clients are notified about the waitlist in automated messages.</div>
                    </div>
                </SummaryCard>
            )
        }

        if (schedulingSubpage === 'blocked-time-types') {
            return (
                <div className="space-y-4">
                    <div className="flex items-center justify-end">
                        <button
                            type="button"
                            onClick={() => setBlockedTimeTypes((current) => [...current, { id: `type-${current.length + 1}`, name: `Custom block ${current.length + 1}`, duration: '45 min', paymentState: 'Unpaid', accent: '#8a76ff' }])}
                            className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
                        >
                            Add
                        </button>
                    </div>
                    {blockedTimeTypes.map((item) => (
                        <div key={item.id} className="flex items-center justify-between rounded-[28px] border border-white/10 bg-[#171717] p-4.5 transition-colors hover:border-white/20 hover:bg-[#1a1a1a]">
                            <div className="flex items-center gap-4">
                                <div className="flex h-15 w-15 items-center justify-center rounded-[18px] bg-[#101010] text-xl font-semibold text-white" style={{ color: item.accent }}>
                                    {item.name.slice(0, 1)}
                                </div>
                                <div>
                                    <div className="text-[1.05rem] font-medium text-white">{item.name}</div>
                                    <div className="mt-1.5 text-[0.92rem] text-white/60">{item.duration} • {item.paymentState}</div>
                                </div>
                            </div>
                            <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Actions <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                        </div>
                    ))}
                </div>
            )
        }

        if (schedulingSubpage === 'resources') {
            return (
                <div className="overflow-hidden rounded-[30px] border border-white/10 bg-[#171717]">
                    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
                        <div className="p-8">
                            <div className="inline-flex rounded-full bg-[#203815] px-4 py-2 text-sm text-[#90ff5f]">Included in your plan</div>
                            <h2 className="mt-6 text-[1.95rem] font-semibold text-white">Manage your resources, rooms and equipment</h2>
                            <div className="mt-6 space-y-3 text-[0.95rem] text-white/78">
                                <div className="flex items-center gap-3"><Check className="h-5 w-5 text-[#90ff5f]" />Assign one or more resources to your services</div>
                                <div className="flex items-center gap-3"><Check className="h-5 w-5 text-[#90ff5f]" />Book appointments with no team members</div>
                                <div className="flex items-center gap-3"><Check className="h-5 w-5 text-[#90ff5f]" />Reporting and insights on resource utilization</div>
                            </div>
                            <div className="mt-6 flex items-center gap-4">
                                <button type="button" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5">Start now</button>
                                <button type="button" className="rounded-full border border-white/10 px-5 py-2.5 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Learn more</button>
                            </div>
                        </div>
                        <div className="h-full min-h-110 bg-[linear-gradient(180deg,#a85f3a_0%,#6b3624_40%,#1b1714_100%)]" />
                    </div>
                </div>
            )
        }

        if (schedulingSubpage === 'cancellation-reasons') {
            return (
                <div className="space-y-4">
                    <div className="flex items-center justify-end gap-3">
                        <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Options <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                        <button
                            type="button"
                            onClick={() => setCancellationReasons((current) => [...current, { id: `reason-${current.length + 1}`, label: `Custom reason ${current.length + 1}` }])}
                            className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
                        >
                            Add
                        </button>
                    </div>
                    {cancellationReasons.map((reason) => (
                        <div key={reason.id} className="flex items-center justify-between rounded-[28px] border border-white/10 bg-[#171717] px-5 py-4.5 transition-colors hover:border-white/20 hover:bg-[#1a1a1a]">
                            <div className="text-[1rem] text-white">{reason.label}</div>
                            {reason.locked ? <Lock className="h-5 w-5 text-white/45" /> : <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Actions <ChevronDown className="ml-2 inline h-4 w-4" /></button>}
                        </div>
                    ))}
                </div>
            )
        }

        if (schedulingSubpage === 'appointment-statuses') {
            return (
                <div className="space-y-4">
                    <div className="flex items-center justify-end">
                        <button
                            type="button"
                            onClick={() => setAppointmentStatuses((current) => [...current, { id: `status-${current.length + 1}`, label: `Custom status ${current.length + 1}`, accent: '#8a76ff', icon: 'confirmed' }])}
                            className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
                        >
                            Add
                        </button>
                    </div>
                    {appointmentStatuses.map((status) => (
                        <div key={status.id} className="flex items-center justify-between overflow-hidden rounded-[28px] border border-white/10 bg-[#171717] transition-colors hover:border-white/20 hover:bg-[#1a1a1a]">
                            <div className="flex items-center gap-4 px-5 py-4.5">
                                <div className="self-stretch w-1 rounded-full" style={{ backgroundColor: status.accent }} />
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#101010] text-white/80"><StatusIcon type={status.icon} /></div>
                                <div className="text-[1rem] text-white">{status.label}</div>
                            </div>
                            <div className="px-5">
                                {status.locked ? <Lock className="h-5 w-5 text-white/45" /> : <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Actions <ChevronDown className="ml-2 inline h-4 w-4" /></button>}
                            </div>
                        </div>
                    ))}
                </div>
            )
        }

        if (schedulingSubpage === 'closed-periods') {
            return (
                <div className="space-y-4">
                    <div className="flex items-center justify-end">
                        <button
                            type="button"
                            onClick={() => setClosedPeriods((current) => [...current, { id: `period-${current.length + 1}`, label: `Closed period ${current.length + 1}`, dates: '24 Dec - 26 Dec' }])}
                            className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
                        >
                            Add
                        </button>
                    </div>
                    {closedPeriods.length === 0 ? (
                        <div className="flex min-h-76 flex-col items-center justify-center rounded-[28px] border border-white/10 bg-[#171717] px-10 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[linear-gradient(180deg,#9f7bff_0%,#5f48c8_100%)] text-white"><CalendarDays className="h-7 w-7" /></div>
                            <div className="mt-6 text-[1.35rem] font-semibold text-white">No upcoming closed periods</div>
                            <p className="mt-3 max-w-xl text-[0.92rem] leading-6 text-white/60">Add closed periods for a single or multiple locations. E.g. Christmas break or a renovation.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {closedPeriods.map((period) => (
                                <div key={period.id} className="rounded-[28px] border border-white/10 bg-[#171717] px-5 py-4.5 transition-colors hover:border-white/20 hover:bg-[#1a1a1a]">
                                    <div className="text-[1rem] text-white">{period.label}</div>
                                    <div className="mt-1.5 text-[0.92rem] text-white/60">{period.dates}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )
        }

        return (
            <div className="space-y-5">
                <SummaryCard title="Online availability" action={<button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Edit</button>}>
                    <div className="space-y-4 text-[0.95rem] text-white/78">
                        <div className="flex items-start gap-3"><Check className="mt-1 h-5 w-5 text-[#69ff74]" />Clients can book appointments immediately before start time, and no more than 12 months in the future.</div>
                        <div className="flex items-start gap-3"><Check className="mt-1 h-5 w-5 text-[#69ff74]" />Clients are allowed to cancel or reschedule anytime.</div>
                    </div>
                </SummaryCard>
                <SummaryCard title="Schedule optimization" action={<button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Edit</button>}>
                    <div className="space-y-4 text-[0.95rem] text-white/78">
                        <div className="flex items-start gap-3"><Check className="mt-1 h-5 w-5 text-[#69ff74]" />Reduce gaps in your calendar and improve occupancy by selecting how time slots are shown to clients online.</div>
                        <div className="flex items-start gap-3"><Check className="mt-1 h-5 w-5 text-[#69ff74]" />Allow online rescheduling using the same availability rules.</div>
                    </div>
                </SummaryCard>
            </div>
        )
    }

    const renderHome = () => (
        <div>
            <div className="mb-7">
                <h1 className="text-[1.85rem] font-semibold tracking-tight text-white">Workspace settings</h1>
                <p className="mt-2 text-[0.94rem] leading-6 text-white/55">Manage settings for {workspaceName}.</p>
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {homeCards.map((card) => (
                    <button
                        key={card.id}
                        type="button"
                        onClick={() => setView(card.id)}
                        className="group min-h-44 rounded-[28px] border border-white/10 bg-[#151515] p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#6f5cff] hover:bg-[#18152c]"
                    >
                        <card.icon className="h-4.5 w-4.5 text-[#8a76ff] transition-transform duration-200 group-hover:scale-110" />
                        <div className="mt-5 text-[1.35rem] font-medium text-white">{card.label}</div>
                        <p className="mt-2 text-[0.88rem] leading-6 text-white/60">{card.description}</p>
                    </button>
                ))}
            </div>
        </div>
    )

    const renderGradientPaymentBanner = (label: string, heading: string, cta: string) => (
        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(90deg,#1f7cf2_0%,#2482f0_45%,#7486f5_100%)]">
            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
                <div className="p-8 text-white">
                    <div className="inline-flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[#1f7cf2]">
                        <WalletCards className="h-5 w-5" />
                        <span className="text-base font-medium">{label}</span>
                    </div>
                    <div className="mt-6 max-w-xl text-[2rem] font-semibold leading-tight">{heading}</div>
                    <button type="button" className="mt-6 inline-flex items-center gap-2 text-lg font-medium text-white/95 transition-colors hover:text-white">
                        {cta}
                        <ChevronRight className="h-5 w-5" />
                    </button>
                </div>
                <div className="relative hidden h-full min-h-54 lg:block">
                    <div className="absolute right-18 top-10 h-36 w-26 rounded-2xl border border-white/35 bg-white/90 shadow-[0_18px_48px_rgba(0,0,0,0.22)]" />
                    <div className="absolute right-8 top-10 h-40 w-28 rotate-18 rounded-[28px] bg-[#16181f] shadow-[0_22px_50px_rgba(0,0,0,0.35)]" />
                </div>
            </div>
        </div>
    )

    const renderEmptyPanel = ({
        icon,
        title,
        description,
        actionLabel,
        onAction,
        actionStyle = 'primary',
    }: {
        icon: React.ReactNode
        title: string
        description: string
        actionLabel?: string
        onAction?: () => void
        actionStyle?: 'primary' | 'secondary'
    }) => (
        <div className="flex min-h-86 flex-col items-center justify-center rounded-[28px] border border-white/10 bg-[#171717] px-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[linear-gradient(180deg,#9f7bff_0%,#5f48c8_100%)] text-white">{icon}</div>
            <div className="mt-6 text-[1.45rem] font-semibold text-white">{title}</div>
            <p className="mt-3 max-w-xl text-[0.94rem] leading-6 text-white/60">{description}</p>
            {actionLabel && onAction && (
                <button
                    type="button"
                    onClick={onAction}
                    className={`mt-6 rounded-full px-6 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${actionStyle === 'primary' ? 'bg-white text-black' : 'border border-white/10 text-white hover:bg-white/5'}`}
                >
                    {actionLabel}
                </button>
            )}
        </div>
    )

    const renderBusinessSetup = () => (
        <DetailShell
            title="Business setup"
            subtitle="Customize business details and manage locations."
            breadcrumb="Workspace settings • Business setup"
            onBack={() => setView('home')}
        >
            <div className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
                <SidebarPanel
                    title="Business setup"
                    items={businessItems}
                    activeItem={businessSubpage}
                    onSelect={(id) => setBusinessSubpage(id as BusinessSubpage)}
                    shortcuts={['Service menu', 'Product list', 'Memberships', 'Clients list']}
                />
                <div className="space-y-5">
                    {businessSubpage === 'business-details' ? renderBusinessDetails() : renderLocations()}
                </div>
            </div>
        </DetailShell>
    )

    const renderScheduling = () => (
        <DetailShell
            title={schedulingSubpage === 'time-calendar' ? 'Time and calendar' : schedulingItems.find((item) => item.id === schedulingSubpage)?.label || 'Scheduling'}
            subtitle="Choose the time and date format for your business, manage appointment behavior and control online booking preferences."
            breadcrumb="Workspace settings • Scheduling"
            onBack={() => setView('home')}
        >
            <div className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
                <SidebarPanel
                    title="Scheduling"
                    items={schedulingItems}
                    activeItem={schedulingSubpage}
                    onSelect={(id) => setSchedulingSubpage(id as SchedulingSubpage)}
                    shortcuts={['Marketplace profile', 'Service menu', 'Scheduled shifts']}
                />
                <div className="space-y-5">{renderSchedulingContent()}</div>
            </div>
        </DetailShell>
    )

    const renderSalesContent = () => {
        if (salesSubpage === 'payment-methods') {
            return (
                <div className="space-y-4">
                    <div className="flex items-center justify-end gap-3">
                        <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Options <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                        <button type="button" onClick={() => setSalesPaymentMethods((current) => [...current, { id: `method-${current.length + 1}`, name: `Custom method ${current.length + 1}`, kind: 'other' }])} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5">Add</button>
                    </div>
                    {salesPaymentMethods.map((method) => (
                        <div key={method.id} className="flex items-center justify-between rounded-[28px] border border-white/10 bg-[#171717] p-5 transition-colors hover:border-white/20 hover:bg-[#1a1a1a]">
                            <div className="flex items-center gap-4">
                                <SalesPaymentMethodIcon kind={method.kind} />
                                <div className="text-[1rem] font-medium text-white">{method.name}</div>
                            </div>
                            {method.locked ? <Lock className="h-5 w-5 text-white/45" /> : <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Actions <ChevronDown className="ml-2 inline h-4 w-4" /></button>}
                        </div>
                    ))}
                </div>
            )
        }

        if (salesSubpage === 'pay-now') {
            return renderGradientPaymentBanner('Payments', 'Low cost, safe and simple payments with Braider', 'View Braider payments')
        }

        if (salesSubpage === 'tax-rates') {
            return taxRates.length === 0 ? (
                <div className="space-y-4">
                    <div className="flex items-center justify-end">
                        <button type="button" onClick={() => setTaxRates([{ id: 'vat', name: 'VAT', rate: '15%' }])} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5">Add tax</button>
                    </div>
                    {renderEmptyPanel({ icon: <CircleDollarSign className="h-7 w-7" />, title: 'No tax rates', description: 'Add tax rates and use groups for multiple taxes, for example combining city and state taxes.', actionLabel: 'Add tax', onAction: () => setTaxRates([{ id: 'vat', name: 'VAT', rate: '15%' }]) })}
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="flex items-center justify-end"><button type="button" onClick={() => setTaxRates((current) => [...current, { id: `tax-${current.length + 1}`, name: `Tax ${current.length + 1}`, rate: '5%' }])} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5">Add tax</button></div>
                    {taxRates.map((tax) => (
                        <div key={tax.id} className="flex items-center justify-between rounded-[28px] border border-white/10 bg-[#171717] px-5 py-4.5 transition-colors hover:border-white/20 hover:bg-[#1a1a1a]">
                            <div>
                                <div className="text-[1rem] text-white">{tax.name}</div>
                                <div className="mt-1.5 text-[0.92rem] text-white/60">{tax.rate}</div>
                            </div>
                            <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Actions <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                        </div>
                    ))}
                </div>
            )
        }

        if (salesSubpage === 'receipts') {
            return (
                <div className="space-y-5">
                    <SummaryCard title="Receipt design" action={<button type="button" onClick={() => setReceiptSettings((current) => ({ ...current, customLine1: current.customLine1 === 'Add' ? `${workspaceName} thanks you` : 'Add', customLine2: current.customLine2 === 'Add' ? 'Visit again soon' : 'Add', receiptFooter: current.receiptFooter === 'Add' ? 'Follow us online' : 'Add' }))} className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Edit</button>}>
                        <p className="text-[0.94rem] leading-6 text-white/60">Choose how your receipts are displayed to clients.</p>
                        <div className="mt-6 grid gap-6 md:grid-cols-2 text-[0.96rem] text-white/85">
                            <div>
                                <div className="text-sm text-white/50">Client mobile and email</div>
                                <div className="mt-1.5">{receiptSettings.showClientMobileEmail ? 'Shown on receipt' : 'Hidden'}</div>
                            </div>
                            <div>
                                <div className="text-sm text-white/50">Client address</div>
                                <div className="mt-1.5">{receiptSettings.showClientAddress ? 'Shown on receipt' : 'Hidden'}</div>
                            </div>
                            <div>
                                <div className="text-sm text-white/50">Receipt title</div>
                                <div className="mt-1.5">{receiptSettings.receiptTitle}</div>
                            </div>
                            <div>
                                <div className="text-sm text-white/50">Receipt custom line 1</div>
                                <div className="mt-1.5 text-[#8a76ff]">{receiptSettings.customLine1}</div>
                            </div>
                            <div>
                                <div className="text-sm text-white/50">Receipt custom line 2</div>
                                <div className="mt-1.5 text-[#8a76ff]">{receiptSettings.customLine2}</div>
                            </div>
                            <div>
                                <div className="text-sm text-white/50">Receipt footer</div>
                                <div className="mt-1.5 text-[#8a76ff]">{receiptSettings.receiptFooter}</div>
                            </div>
                        </div>
                    </SummaryCard>
                    <SummaryCard title="Receipt sequencing" action={<button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Manage</button>}>
                        <div className="space-y-5 text-[0.96rem] text-white/85">
                            <div>
                                <div className="text-sm text-white/50">Receipt No. Prefix</div>
                                <div className="mt-1.5">-</div>
                            </div>
                            <div>
                                <div className="text-sm text-white/50">Next receipt number</div>
                                <div className="mt-1.5">1</div>
                            </div>
                        </div>
                    </SummaryCard>
                </div>
            )
        }

        if (salesSubpage === 'tipping') {
            return (
                <SummaryCard title="Tipping options">
                    <div className="space-y-6">
                        <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-6">
                            <div>
                                <div className="text-[1rem] text-white">Display a tip option screen at the Point of Sale</div>
                                <button type="button" className="mt-1.5 text-sm text-[#8a76ff]">Learn more</button>
                            </div>
                            <button type="button" onClick={() => setTippingEnabled((current) => !current)} className={`relative h-8 w-14 rounded-full transition-colors ${tippingEnabled ? 'bg-[#7f61ff]' : 'bg-white/15'}`}>
                                <span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-transform ${tippingEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
                            </button>
                        </div>
                        <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center border-b border-white/10 pb-5">
                            <div>
                                <div className="text-[1rem] text-white">Default values</div>
                                <div className="mt-1.5 text-[0.92rem] text-white/60">{tippingValues}</div>
                            </div>
                            <button type="button" onClick={() => setTippingValues((current) => current === '10% • 18% • 25%' ? '5% • 10% • 15%' : '10% • 18% • 25%')} className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Edit</button>
                        </div>
                        <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center border-b border-white/10 pb-5">
                            <div>
                                <div className="text-[1rem] text-white">Tip calculation</div>
                                <div className="mt-1.5 text-[0.92rem] text-white/60">{tipCalculation}</div>
                            </div>
                            <button type="button" onClick={() => setTipCalculation((current) => current === 'All items included' ? 'Services only' : 'All items included')} className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Edit</button>
                        </div>
                        <button type="button" className="text-base text-[#8a76ff] transition-colors hover:text-[#a699ff]">Advanced options</button>
                    </div>
                </SummaryCard>
            )
        }

        if (salesSubpage === 'service-charges') {
            return serviceCharges.length === 0 ? (
                <div className="space-y-4">
                    <div className="flex items-center justify-end"><button type="button" onClick={() => setServiceCharges([{ id: 'charge-1', name: 'Weekend fee', amount: '$200' }])} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5">Add</button></div>
                    {renderEmptyPanel({ icon: <ReceiptText className="h-7 w-7" />, title: 'No service charges', description: 'Add service charges that you can automatically or manually add during checkout.', actionLabel: 'Add', onAction: () => setServiceCharges([{ id: 'charge-1', name: 'Weekend fee', amount: '$200' }]) })}
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="flex items-center justify-end"><button type="button" onClick={() => setServiceCharges((current) => [...current, { id: `charge-${current.length + 1}`, name: `Service charge ${current.length + 1}`, amount: '$100' }])} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5">Add</button></div>
                    {serviceCharges.map((charge) => (
                        <div key={charge.id} className="flex items-center justify-between rounded-[28px] border border-white/10 bg-[#171717] px-5 py-4.5 transition-colors hover:border-white/20 hover:bg-[#1a1a1a]">
                            <div>
                                <div className="text-[1rem] text-white">{charge.name}</div>
                                <div className="mt-1.5 text-[0.92rem] text-white/60">{charge.amount}</div>
                            </div>
                            <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Actions <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                        </div>
                    ))}
                </div>
            )
        }

        return giftCardsActive ? (
            <div className="space-y-4">
                <div className="flex items-center justify-end"><button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Options <ChevronDown className="ml-2 inline h-4 w-4" /></button></div>
                <div className="flex min-h-86 flex-col items-center justify-center rounded-[28px] border border-white/10 bg-[#171717] px-10 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[linear-gradient(180deg,#9f7bff_0%,#5f48c8_100%)] text-white"><Ticket className="h-7 w-7" /></div>
                    <div className="mt-6 text-[1.45rem] font-semibold text-white">Gift cards active</div>
                    <p className="mt-3 max-w-xl text-[0.94rem] leading-6 text-white/60">Clients can now buy personalized gift cards for your business.</p>
                </div>
            </div>
        ) : (
            <div className="space-y-4">
                <div className="flex items-center justify-end"><button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Options <ChevronDown className="ml-2 inline h-4 w-4" /></button></div>
                {renderEmptyPanel({ icon: <Ticket className="h-7 w-7" />, title: 'Gift cards inactive', description: 'Let your clients buy personalized gift cards and send to friends and family for your business.', actionLabel: 'Set up', onAction: () => setGiftCardsActive(true) })}
            </div>
        )
    }

    const renderBillingContent = () => {
        if (billingSubpage === 'billing-details') {
            return billingConfigured ? (
                <SummaryCard title="Billing details" action={<button type="button" onClick={() => setBillingSetupOpen(true)} className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Edit</button>}>
                    <p className="text-[0.94rem] leading-6 text-white/60">These details are used for invoices issued to you from Braider, and for collecting payments.</p>
                    <div className="mt-6 grid gap-6 md:grid-cols-2 text-[0.96rem] text-white/85">
                        <div>
                            <div className="text-sm text-white/50">Account type</div>
                            <div className="mt-1.5">{billingSetup.accountType}</div>
                        </div>
                        <div>
                            <div className="text-sm text-white/50">VAT number</div>
                            <div className="mt-1.5">{billingSetup.vatNumber || 'Not added yet'}</div>
                        </div>
                        <div>
                            <div className="text-sm text-white/50">Billing contact</div>
                            <div className="mt-1.5">{billingSetup.firstName || workspaceProfile.full_name} {billingSetup.lastName}</div>
                        </div>
                        <div>
                            <div className="text-sm text-white/50">Address</div>
                            <div className="mt-1.5">{billingSetup.address}</div>
                        </div>
                    </div>
                </SummaryCard>
            ) : renderEmptyPanel({ icon: <Landmark className="h-7 w-7" />, title: 'Add your billing details', description: 'These details are used for invoices from Braider and accepting client payments.', actionLabel: 'Set up now', onAction: () => setBillingSetupOpen(true) })
        }

        if (billingSubpage === 'payment-methods') {
            return billingConfigured ? (
                <SummaryCard title="Payment methods">
                    <div className="flex items-center justify-between rounded-[28px] border border-white/10 bg-[#171717] p-5 transition-colors hover:border-white/20 hover:bg-[#1a1a1a]">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#101010] text-[#8a76ff]"><CreditCard className="h-6 w-6" /></div>
                            <div>
                                <div className="text-[1rem] font-medium text-white">{billingSetup.cardHolder || workspaceProfile.full_name}</div>
                                <div className="mt-1.5 text-[0.92rem] text-white/60">{maskedCardNumber} • Expires {billingSetup.expiryDate || 'MM/YY'}</div>
                            </div>
                        </div>
                        <button type="button" onClick={() => setBillingSetupOpen(true)} className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Manage</button>
                    </div>
                </SummaryCard>
            ) : renderEmptyPanel({ icon: <CreditCard className="h-7 w-7" />, title: 'Add a payment method', description: 'Pay for your subscription, marketing, add-ons and much more with a card on file.', actionLabel: 'Set up now', onAction: () => setBillingSetupOpen(true) })
        }

        if (billingSubpage === 'communication-balance') {
            return (
                <SummaryCard title="Communication balance">
                    <div className="space-y-5">
                        <div className="flex items-start justify-between gap-6 rounded-3xl border border-white/10 bg-[#171717] p-5">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#74d88a_0%,#45aaf2_100%)] text-white"><MessageCircle className="h-5 w-5" /></div>
                                <div>
                                    <div className="flex items-center gap-3 text-[1rem] font-medium text-white">Email notifications <span className="rounded-full bg-[#173815] px-3 py-1 text-xs text-[#8cff70]">Free</span></div>
                                    <div className="mt-1.5 max-w-xl text-[0.92rem] leading-6 text-white/60">Unlimited booking confirmations and reminders, included in your plan at no extra cost.</div>
                                </div>
                            </div>
                            <div className="text-[1.8rem] font-semibold text-white">Unlimited</div>
                        </div>
                        <div className="rounded-3xl border border-white/10 bg-[#171717] p-5">
                            <div className="flex items-start justify-between gap-6">
                                <div className="flex items-start gap-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#74d88a_0%,#45aaf2_100%)] text-white"><MessageCircle className="h-5 w-5" /></div>
                                    <div>
                                        <div className="text-[1rem] font-medium text-white">Text and WhatsApp notifications</div>
                                        <div className="mt-1.5 text-[0.92rem] text-white/60">Shared balance for text and WhatsApp notifications</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-[1.8rem] font-semibold text-white">USD 0.00</div>
                                    <div className="mt-1.5 text-[0.92rem] text-white/60">Current balance</div>
                                </div>
                            </div>
                            <div className="mt-5 flex items-center justify-between gap-6 rounded-[20px] border border-[#6c3908] bg-[#5a2e09] px-5 py-4">
                                <div className="max-w-xl text-[0.92rem] leading-6 text-white/92">Enable auto top-up to keep your text and WhatsApp notifications sending automatically when your monthly quota is used up.</div>
                                <button type="button" onClick={() => setCommunicationAutoTopUp((current) => !current)} className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black">{communicationAutoTopUp ? 'Enabled' : 'Enable'}</button>
                            </div>
                            <button type="button" className="mt-5 rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Actions <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                        </div>
                    </div>
                </SummaryCard>
            )
        }

        if (billingSubpage === 'invoices-and-fees') {
            return renderEmptyPanel({ icon: <FileText className="h-7 w-7" />, title: 'No documents available yet', description: 'Your invoices and fees for using paid features will appear here.' })
        }

        return (
            <div className="space-y-5">
                <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#1d1d1d]">
                    <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
                        <div className="p-8">
                            <div className="max-w-xl text-[2rem] font-semibold leading-tight text-white">Discover new add-ons to enhance your Braider app for your business</div>
                            <button type="button" className="mt-10 inline-flex items-center gap-2 text-lg font-medium text-white transition-colors hover:text-white/85">View add-ons <ChevronRight className="h-5 w-5" /></button>
                        </div>
                        <div className="hidden min-h-56 bg-[radial-gradient(circle_at_top_right,#8b5cf6_0%,transparent_32%),radial-gradient(circle_at_25%_30%,#2563eb_0%,transparent_24%),#2a2a2a] lg:block" />
                    </div>
                </div>
                <div>
                    <div className="mb-3 text-[1rem] text-white">Plan</div>
                    <div className="mb-3 flex items-center justify-between gap-6 rounded-[20px] border border-[#6c3908] bg-[#5a2e09] px-5 py-4 text-white">
                        <div className="max-w-xl text-[0.94rem] leading-6">Activate your plan to ensure uninterrupted access after your free trial ends in <span className="font-semibold">6 days</span>.</div>
                        <button type="button" className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black">Activate plan</button>
                    </div>
                    <div className="flex items-center justify-between rounded-3xl border border-white/10 bg-[#171717] p-5 transition-colors hover:border-white/20 hover:bg-[#1a1a1a]">
                        <div className="flex items-center gap-4">
                            <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#8b5cf6_0%,#ec4899_100%)] text-white"><CreditCard className="h-6 w-6" /></div>
                            <div>
                                <div className="text-[1rem] font-medium text-white">Braider for business</div>
                                <div className="mt-1 text-[0.92rem] text-white/60">USD 29 per month after trial</div>
                                <div className="mt-1 text-[0.92rem] text-white/60">Free trial ends in 14 days (demo)</div>
                            </div>
                        </div>
                        <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Actions <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                    </div>
                </div>
                <div>
                    <div className="mb-3 text-[1rem] text-white">Add-ons</div>
                    <div className="flex items-center justify-between rounded-3xl border border-white/10 bg-[#171717] p-5 transition-colors hover:border-white/20 hover:bg-[#1a1a1a]">
                        <div className="flex items-center gap-4">
                            <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#667eea_0%,#764ba2_100%)] text-white"><MessageCircle className="h-6 w-6" /></div>
                            <div>
                                <div className="text-[1rem] font-medium text-white">Premium Support</div>
                                <div className="mt-1 text-[0.92rem] text-white/60">Included in Braider for business</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    const renderPaymentsContent = () => {
        if (paymentsSubpage === 'payment-policy') {
            return (
                <div className="space-y-5">
                    {renderGradientPaymentBanner('Payments', 'Low cost, safe and simple payments with Braider', 'View Braider payments')}
                    <SummaryCard
                        title="Payment policy"
                        action={
                            <button
                                type="button"
                                onClick={() => setPaymentEditOpen((current) => !current)}
                                className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5"
                            >
                                {paymentEditOpen ? 'Cancel' : 'Edit'}
                            </button>
                        }
                    >
                        {paymentEditOpen ? (
                            <form onSubmit={handleDepositSubmit} className="space-y-5">
                                <label className="block">
                                    <span className="mb-2 block text-sm text-white/65">Required deposit (%)</span>
                                    <input name="deposit_percentage" type="number" min="0" max="100" defaultValue={workspaceProfile.deposit_percentage || 25} className="w-full rounded-2xl border border-white/10 bg-[#101010] px-4 py-2.5 outline-none" />
                                </label>
                                <p className="text-[0.94rem] leading-6 text-white/60">Clients will pay this percentage upfront when booking.</p>
                                <div className="flex items-center justify-end gap-4 border-t border-white/10 pt-5">
                                    {savedMessage && <span className="text-sm text-emerald-400">{savedMessage}</span>}
                                    <button type="submit" disabled={loadingState === 'deposit'} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-white/90 disabled:opacity-50">
                                        {loadingState === 'deposit' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                        Save policy
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="space-y-4 text-[0.96rem] text-white/85">
                                <div>
                                    <div className="text-sm text-white/50">Required deposit</div>
                                    <div className="mt-2 text-[2rem] font-semibold text-white">{workspaceProfile.deposit_percentage || 25}%</div>
                                </div>
                                <p className="text-[0.94rem] leading-6 text-white/60">Clients will pay this percentage upfront when booking. Late cancellations and no-shows forfeit the deposit.</p>
                            </div>
                        )}
                    </SummaryCard>
                </div>
            )
        }

        return cardTerminals.length === 0 ? (
            renderEmptyPanel({ icon: <CreditCard className="h-7 w-7" />, title: 'No card terminals yet', description: 'Add and manage card terminals used by your workspace for in-store payments.', actionLabel: 'Add terminal', onAction: () => setCardTerminals([{ id: 'terminal-1', name: 'Front desk terminal', status: 'Active' }]) })
        ) : (
            <div className="space-y-4">
                <div className="flex items-center justify-end"><button type="button" onClick={() => setCardTerminals((current) => [...current, { id: `terminal-${current.length + 1}`, name: `Terminal ${current.length + 1}`, status: 'Active' }])} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5">Add terminal</button></div>
                {cardTerminals.map((terminal) => (
                    <div key={terminal.id} className="flex items-center justify-between rounded-[28px] border border-white/10 bg-[#171717] px-5 py-4.5 transition-colors hover:border-white/20 hover:bg-[#1a1a1a]">
                        <div>
                            <div className="text-[1rem] text-white">{terminal.name}</div>
                            <div className="mt-1.5 text-[0.92rem] text-white/60">{terminal.status}</div>
                        </div>
                        <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Actions <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                    </div>
                ))}
            </div>
        )
    }

    const renderSales = () => (
        <DetailShell
            title={salesItems.find((item) => item.id === salesSubpage)?.label || 'Sales'}
            subtitle={salesSubpage === 'payment-methods' ? 'View and customize payment methods displayed at checkout for your team members.' : salesSubpage === 'pay-now' ? 'Collect payment in one tap from the appointment panel, skipping the checkout flow entirely.' : salesSubpage === 'tax-rates' ? 'Set the tax defaults to automatically apply them in appointments and sales.' : salesSubpage === 'receipts' ? 'Customize the content displayed on sales receipts issued to your clients.' : salesSubpage === 'tipping' ? 'Choose when to ask clients to tip and customize default tipping values.' : salesSubpage === 'service-charges' ? 'Manage extra charges that you can automatically or manually add during checkout.' : 'Choose how you would like to sell your gift cards, and customize their settings.'}
            breadcrumb="Workspace settings • Sales"
            onBack={() => setView('home')}
        >
            <div className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
                <SidebarPanel
                    title="Sales"
                    items={salesItems}
                    activeItem={salesSubpage}
                    onSelect={(id) => setSalesSubpage(id as SalesSubpage)}
                />
                <div className="space-y-5">{renderSalesContent()}</div>
            </div>
        </DetailShell>
    )

    const renderBilling = () => (
        <DetailShell
            title={billingItems.find((item) => item.id === billingSubpage)?.label || 'Billing'}
            subtitle={billingSubpage === 'billing-details' ? 'These details are used for invoices issued to you from Braider, and for collecting payments.' : billingSubpage === 'payment-methods' ? 'Used to pay Braider fees and purchases.' : billingSubpage === 'communication-balance' ? 'Manage your balance for client communication, like messages and calls.' : billingSubpage === 'invoices-and-fees' ? 'View previous charges from Braider, download invoices and fee activities.' : 'View and manage active plan and add-on subscriptions.'}
            breadcrumb="Workspace settings • Billing"
            onBack={() => setView('home')}
        >
            <div className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
                <SidebarPanel
                    title="Billing"
                    items={billingItems}
                    activeItem={billingSubpage}
                    onSelect={(id) => setBillingSubpage(id as BillingSubpage)}
                    shortcuts={['Locations']}
                />
                <div className="space-y-5">{renderBillingContent()}</div>
            </div>
        </DetailShell>
    )

    const renderPayments = () => (
        <DetailShell
            title={paymentsItems.find((item) => item.id === paymentsSubpage)?.label || 'Payments'}
            subtitle={paymentsSubpage === 'payment-policy' ? 'Choose if clients prepay for appointments and manage no-show and late cancellation fees.' : 'Manage card terminals used by your workspace for in-store payments.'}
            breadcrumb="Workspace settings • Payments"
            onBack={() => setView('home')}
        >
            <div className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
                <SidebarPanel
                    title="Payments"
                    items={paymentsItems}
                    activeItem={paymentsSubpage}
                    onSelect={(id) => setPaymentsSubpage(id as PaymentsSubpage)}
                />
                <div className="space-y-5">{renderPaymentsContent()}</div>
            </div>
        </DetailShell>
    )

    return (
        <div className="flex-1 overflow-auto bg-[#111112] text-white">
            <div className="mx-auto max-w-295 p-6">
                {view === 'home' && renderHome()}
                {view === 'business-setup' && renderBusinessSetup()}
                {view === 'scheduling' && renderScheduling()}
                {view === 'sales' && renderSales()}
                {view === 'billing' && renderBilling()}
                {view === 'payments' && renderPayments()}
            </div>
            {billingSetupOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-[#111112] px-8 py-12 text-white">
                    <div className="mx-auto max-w-220">
                        <div className="flex justify-end gap-4">
                            <button type="button" onClick={() => setBillingSetupOpen(false)} className="rounded-full border border-white/10 px-8 py-4 text-lg text-white/80 transition-colors hover:border-white/20 hover:bg-white/5">Close</button>
                            <button type="button" onClick={handleBillingSetupSave} className="rounded-full bg-white px-8 py-4 text-lg font-semibold text-black transition-transform hover:-translate-y-0.5">Save</button>
                        </div>
                        <div className="mt-14 max-w-3xl text-[3.3rem] font-semibold leading-tight">Add your payment method and billing details</div>

                        <div className="mt-10 rounded-[28px] border border-white/10 bg-[#171717] p-8">
                            <div className="space-y-6">
                                <div>
                                    <div className="mb-3 text-lg text-white">Card holder full name</div>
                                    <input value={billingSetup.cardHolder} onChange={(event) => updateBillingField('cardHolder', event.target.value)} placeholder="Add card holder full name" className="w-full rounded-2xl border border-white/10 bg-[#101010] px-5 py-4 text-lg outline-none placeholder:text-white/25" />
                                </div>
                                <div>
                                    <div className="mb-3 text-lg text-white">Card number</div>
                                    <input value={billingSetup.cardNumber} onChange={(event) => updateBillingField('cardNumber', event.target.value)} placeholder="Credit or debit card number" className="w-full rounded-2xl border border-white/10 bg-[#101010] px-5 py-4 text-lg outline-none placeholder:text-white/25" />
                                </div>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <div className="mb-3 text-lg text-white">Expiry date</div>
                                        <input value={billingSetup.expiryDate} onChange={(event) => updateBillingField('expiryDate', event.target.value)} placeholder="MM/YY" className="w-full rounded-2xl border border-white/10 bg-[#101010] px-5 py-4 text-lg outline-none placeholder:text-white/25" />
                                    </div>
                                    <div>
                                        <div className="mb-3 text-lg text-white">CVV</div>
                                        <input value={billingSetup.cvv} onChange={(event) => updateBillingField('cvv', event.target.value)} placeholder="3 digits" className="w-full rounded-2xl border border-white/10 bg-[#101010] px-5 py-4 text-lg outline-none placeholder:text-white/25" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12 rounded-[28px] border border-white/10 bg-[#171717] p-8">
                            <div className="text-[2rem] font-semibold text-white">Billing details</div>
                            <div className="mt-1 text-lg text-white/60">Provide the details that you would like to appear on your invoice</div>
                            <div className="mt-8 space-y-6">
                                <div>
                                    <div className="mb-3 text-lg text-white">Account type</div>
                                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#101010] px-5 py-4 text-lg text-white/85">
                                        <span>{billingSetup.accountType}</span>
                                        <ChevronDown className="h-5 w-5 text-white/45" />
                                    </div>
                                </div>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <div className="mb-3 text-lg text-white">First name</div>
                                        <input value={billingSetup.firstName} onChange={(event) => updateBillingField('firstName', event.target.value)} className="w-full rounded-2xl border border-white/10 bg-[#101010] px-5 py-4 text-lg outline-none" />
                                    </div>
                                    <div>
                                        <div className="mb-3 text-lg text-white">Last name</div>
                                        <input value={billingSetup.lastName} onChange={(event) => updateBillingField('lastName', event.target.value)} className="w-full rounded-2xl border border-white/10 bg-[#101010] px-5 py-4 text-lg outline-none" />
                                    </div>
                                </div>
                                <div>
                                    <div className="mb-3 text-lg text-white">VAT number <span className="text-white/45">(Optional)</span></div>
                                    <input value={billingSetup.vatNumber} onChange={(event) => updateBillingField('vatNumber', event.target.value)} className="w-full rounded-2xl border border-white/10 bg-[#101010] px-5 py-4 text-lg outline-none" />
                                </div>
                                <div>
                                    <div className="mb-3 text-lg text-white">Address</div>
                                    <input value={billingSetup.address} onChange={(event) => updateBillingField('address', event.target.value)} className="w-full rounded-2xl border border-white/10 bg-[#101010] px-5 py-4 text-lg outline-none" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
