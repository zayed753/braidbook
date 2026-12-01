'use client'

import { formatUsd } from '@/lib/currency'

import { useMemo, useState } from 'react'
import { ArrowRightLeft, ChevronDown, Download, Filter, Mail, Phone, Search, UserRoundPlus, X } from 'lucide-react'

interface Client {
    id: string
    name: string
    email: string
    phone: string | null
    avatar_url: string | null
    isRegistered: boolean
    appointmentCount?: number
    totalSpent?: number
    lastVisit?: string
    createdAt?: string
}

interface ClientsPageProps {
    initialClients: Client[]
}

export default function ClientsPage({ initialClients }: ClientsPageProps) {
    const [clients] = useState<Client[]>(initialClients)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedClient, setSelectedClient] = useState<Client | null>(null)
    const [showOptionsMenu, setShowOptionsMenu] = useState(false)
    const [showSortMenu, setShowSortMenu] = useState(false)
    const [showFilters, setShowFilters] = useState(false)
    const [segmentFilter, setSegmentFilter] = useState<'all' | 'registered' | 'guest'>('all')
    const [sortOrder, setSortOrder] = useState<'created-desc' | 'created-asc' | 'first-asc' | 'first-desc' | 'last-asc' | 'last-desc'>('created-desc')

    const filteredClients = useMemo(() => {
        const base = clients.filter((client) => {
            const matchesSearch = client.name?.toLowerCase().includes(searchQuery.toLowerCase())
                || client.email?.toLowerCase().includes(searchQuery.toLowerCase())
                || client.phone?.includes(searchQuery)

            const matchesSegment = segmentFilter === 'all'
                || (segmentFilter === 'registered' && client.isRegistered)
                || (segmentFilter === 'guest' && !client.isRegistered)

            return matchesSearch && matchesSegment
        })

        return base.sort((left, right) => {
            const [field, direction] = sortOrder.split('-') as [string, 'asc' | 'desc']

            let leftValue = ''
            let rightValue = ''

            if (field === 'created') {
                leftValue = left.createdAt || ''
                rightValue = right.createdAt || ''
            } else if (field === 'first') {
                leftValue = left.name.split(' ')[0] || ''
                rightValue = right.name.split(' ')[0] || ''
            } else {
                leftValue = left.name.split(' ').slice(1).join(' ') || left.name
                rightValue = right.name.split(' ').slice(1).join(' ') || right.name
            }

            const comparison = leftValue.localeCompare(rightValue)
            return direction === 'asc' ? comparison : -comparison
        })
    }, [clients, searchQuery, segmentFilter, sortOrder])

    const createdNewestLabel = sortOrder === 'created-desc'
        ? 'Created at (newest first)'
        : sortOrder === 'created-asc'
            ? 'Created at (oldest first)'
            : sortOrder === 'first-asc'
                ? 'First name (A-Z)'
                : sortOrder === 'first-desc'
                    ? 'First name (Z-A)'
                    : sortOrder === 'last-asc'
                        ? 'Last name (A-Z)'
                        : 'Last name (Z-A)'

    const selectedClientCreated = selectedClient?.createdAt
        ? new Date(selectedClient.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : 'Unknown'

    return (
        <div className="flex flex-1 overflow-hidden bg-[#0f0f10] text-white">
            <div className="relative flex min-w-0 flex-1 overflow-hidden">
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-5xl font-semibold tracking-tight">Clients list</h1>
                                <span className="rounded-full bg-white/8 px-3 py-1 text-sm text-white/65">{filteredClients.length}</span>
                            </div>
                            <p className="mt-3 text-lg text-white/55">View, add, edit and delete your client&apos;s details. <span className="text-[#8a76ff]">Learn more</span></p>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setShowOptionsMenu((current) => !current)}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a] px-6 py-3 text-sm font-medium transition-colors hover:bg-white/5"
                                >
                                    Options
                                    <ChevronDown className="h-4 w-4" />
                                </button>

                                {showOptionsMenu && (
                                    <div className="absolute right-0 top-full z-20 mt-3 w-56 rounded-2xl border border-white/10 bg-[#1b1b1d] p-2 shadow-[0_16px_48px_rgba(0,0,0,0.45)]">
                                        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-white/90 transition-colors hover:bg-white/6"><ArrowRightLeft className="h-4 w-4 text-white/45" />Import clients</button>
                                        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-white/90 transition-colors hover:bg-white/6"><ArrowRightLeft className="h-4 w-4 text-white/45" />Merge clients</button>
                                        <div className="my-2 border-t border-white/10" />
                                        <div className="px-4 pb-2 pt-1 text-xs uppercase tracking-[0.2em] text-white/35">Export</div>
                                        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-white/90 transition-colors hover:bg-white/6"><Download className="h-4 w-4 text-white/45" />Excel</button>
                                        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-white/90 transition-colors hover:bg-white/6"><Download className="h-4 w-4 text-white/45" />CSV</button>
                                    </div>
                                )}
                            </div>

                            <button className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-white/90">Add</button>
                        </div>
                    </div>

                    <section className="mt-8 overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(90deg,#1b1b1b_0%,#231b47_55%,#b116e2_100%)]">
                        <div className="flex items-start justify-between gap-6 px-6 py-7">
                            <div>
                                <h2 className="text-3xl font-semibold">Import your client list</h2>
                                <p className="mt-2 max-w-3xl text-base text-white/70">Takes a few minutes and prevents new client fees for existing clients who book online</p>
                                <div className="mt-6 flex items-center gap-6">
                                    <button className="rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10">Start import</button>
                                    <button className="text-sm text-white/75 transition-colors hover:text-white">Learn more</button>
                                </div>
                            </div>
                            <button className="rounded-full p-2 text-white/80 transition-colors hover:bg-white/10">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                    </section>

                    <div className="mt-8 rounded-[26px] border border-white/10 bg-[#151515] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="relative min-w-70 flex-1">
                                    <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/35" />
                                    <input
                                        type="text"
                                        placeholder="Name, email or phone"
                                        value={searchQuery}
                                        onChange={(event) => setSearchQuery(event.target.value)}
                                        className="w-full rounded-full border border-white/10 bg-[#101010] py-3 pl-12 pr-4 text-white outline-none placeholder:text-white/35 focus:border-[#6f5cff]"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowFilters(true)}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a] px-5 py-3 text-sm font-medium transition-colors hover:bg-white/5"
                                >
                                    <Filter className="h-4 w-4" />
                                    Filters
                                </button>
                            </div>

                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setShowSortMenu((current) => !current)}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a] px-5 py-3 text-sm font-medium transition-colors hover:bg-white/5"
                                >
                                    {createdNewestLabel}
                                    <ChevronDown className="h-4 w-4" />
                                </button>

                                {showSortMenu && (
                                    <div className="absolute right-0 top-full z-20 mt-3 w-64 rounded-2xl border border-white/10 bg-[#1b1b1d] p-2 shadow-[0_16px_48px_rgba(0,0,0,0.45)]">
                                        {[
                                            ['first-asc', 'First name (A-Z)'],
                                            ['first-desc', 'First name (Z-A)'],
                                            ['last-asc', 'Last name (A-Z)'],
                                            ['last-desc', 'Last name (Z-A)'],
                                            ['created-asc', 'Created at (oldest first)'],
                                            ['created-desc', 'Created at (newest first)'],
                                        ].map(([value, label]) => (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() => {
                                                    setSortOrder(value as typeof sortOrder)
                                                    setShowSortMenu(false)
                                                }}
                                                className={`w-full rounded-xl px-4 py-3 text-left text-sm transition-colors ${sortOrder === value ? 'bg-white/8 text-white' : 'text-white/80 hover:bg-white/6'}`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 overflow-hidden rounded-[26px] border border-white/10 bg-[#121212]">
                        <div className="grid grid-cols-[48px_minmax(260px,2fr)_1.2fr_0.8fr_0.8fr_1fr] items-center gap-4 border-b border-white/10 px-5 py-4 text-sm text-white/60">
                            <div><input type="checkbox" className="h-5 w-5 rounded border-white/15 bg-transparent" /></div>
                            <div>Client name</div>
                            <div>Mobile number</div>
                            <div>Reviews</div>
                            <div>Sales</div>
                            <div>Created at</div>
                        </div>

                        <div className="divide-y divide-white/10">
                            {filteredClients.map((client) => (
                                <button
                                    key={client.id}
                                    type="button"
                                    onClick={() => setSelectedClient(client)}
                                    className="grid w-full grid-cols-[48px_minmax(260px,2fr)_1.2fr_0.8fr_0.8fr_1fr] items-center gap-4 px-5 py-5 text-left transition-colors hover:bg-white/5"
                                >
                                    <div><input type="checkbox" className="h-5 w-5 rounded border-white/15 bg-transparent" onChange={() => { }} onClick={(event) => event.stopPropagation()} /></div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#2b255f] text-lg font-semibold text-white">
                                            {client.name?.charAt(0).toUpperCase() || 'C'}
                                        </div>
                                        <div>
                                            <div className="text-lg font-medium text-white">{client.name}</div>
                                            <div className="mt-1 text-sm text-white/55">{client.email}</div>
                                        </div>
                                    </div>
                                    <div className="text-white/70">{client.phone || '-'}</div>
                                    <div className="text-white/70">-</div>
                                    <div className="text-white/90">{formatUsd(client.totalSpent || 0)}</div>
                                    <div className="text-white/70">{client.createdAt ? new Date(client.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}</div>
                                </button>
                            ))}

                            {filteredClients.length === 0 && (
                                <div className="px-6 py-16 text-center text-white/55">No clients match the current filters.</div>
                            )}
                        </div>
                    </div>
                </div>

                {selectedClient && (
                    <>
                        <button type="button" className="fixed inset-0 z-30 bg-black/35" onClick={() => setSelectedClient(null)} aria-label="Close client drawer" />
                        <aside className="fixed right-0 top-14 bottom-0 z-40 flex w-full max-w-260 overflow-hidden border-l border-white/10 bg-[#111112] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
                            <div className="w-85 shrink-0 border-r border-white/10 bg-[#121214] p-8">
                                <button type="button" onClick={() => setSelectedClient(null)} className="rounded-full border border-white/10 p-3 text-white/60 transition-colors hover:bg-white/6 hover:text-white">
                                    <X className="h-5 w-5" />
                                </button>

                                <div className="mt-10 text-center">
                                    <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[#2b255f] text-4xl font-semibold">{selectedClient.name?.charAt(0).toUpperCase() || 'C'}</div>
                                    <h2 className="mt-8 text-4xl font-semibold">{selectedClient.name}</h2>
                                    <p className="mt-2 text-lg text-white/60">{selectedClient.email}</p>
                                </div>

                                <div className="mt-8 flex items-center gap-3">
                                    <button className="rounded-full border border-white/10 bg-[#1a1a1a] px-5 py-3 text-sm font-medium transition-colors hover:bg-white/6">Actions</button>
                                    <button className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-white/90">Book now</button>
                                </div>

                                <div className="mt-8 border-t border-white/10 pt-8 text-sm text-white/70">
                                    <div className="flex items-center gap-3 py-3"><UserRoundPlus className="h-4 w-4 text-white/45" />Created {selectedClientCreated}</div>
                                    <div className="flex items-center gap-3 py-3"><Mail className="h-4 w-4 text-white/45" />{selectedClient.email || 'No email'}</div>
                                    <div className="flex items-center gap-3 py-3"><Phone className="h-4 w-4 text-white/45" />{selectedClient.phone || 'No phone number'}</div>
                                </div>
                            </div>

                            <div className="w-55 shrink-0 border-r border-white/10 bg-[#101011] p-6">
                                <nav className="space-y-1">
                                    <button className="w-full rounded-2xl bg-[#2b255f] px-4 py-3 text-left text-sm font-medium text-white">Overview</button>
                                    <button className="w-full rounded-2xl px-4 py-3 text-left text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white">Appointments <span className="ml-2 rounded-full bg-white/8 px-2 py-0.5 text-xs">{selectedClient.appointmentCount || 0}</span></button>
                                    <button className="w-full rounded-2xl px-4 py-3 text-left text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white">Sales</button>
                                    <button className="w-full rounded-2xl px-4 py-3 text-left text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white">Client details</button>
                                    <button className="w-full rounded-2xl px-4 py-3 text-left text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white">Items</button>
                                    <button className="w-full rounded-2xl px-4 py-3 text-left text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white">Documents</button>
                                    <button className="w-full rounded-2xl px-4 py-3 text-left text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white">Wallet</button>
                                </nav>
                            </div>

                            <div className="min-w-0 flex-1 overflow-y-auto p-8">
                                <h3 className="text-5xl font-semibold">Overview</h3>
                                <div className="mt-10 space-y-8">
                                    <section>
                                        <div className="mb-4 flex items-center justify-between">
                                            <h4 className="text-2xl font-medium">Wallet</h4>
                                            <button className="text-sm text-[#8a76ff] hover:text-[#a796ff]">View wallet</button>
                                        </div>
                                        <div className="rounded-3xl border border-white/10 bg-[#161616] p-6">
                                            <div className="text-lg text-white/60">Balance</div>
                                            <div className="mt-4 text-5xl font-semibold">{formatUsd(0, { decimals: 0 })}</div>
                                        </div>
                                    </section>

                                    <section>
                                        <h4 className="text-2xl font-medium">Summary</h4>
                                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                                            <div className="rounded-3xl border border-white/10 bg-[#161616] p-6 md:col-span-2">
                                                <div className="text-lg text-white/60">Total sales</div>
                                                <div className="mt-4 text-5xl font-semibold">{formatUsd(selectedClient.totalSpent || 0, { decimals: 0 })}</div>
                                            </div>
                                            <div className="rounded-3xl border border-white/10 bg-[#161616] p-6">
                                                <div className="text-lg text-white/60">Appointments</div>
                                                <div className="mt-4 text-5xl font-semibold">{selectedClient.appointmentCount || 0}</div>
                                            </div>
                                            <div className="rounded-3xl border border-white/10 bg-[#161616] p-6">
                                                <div className="text-lg text-white/60">Rating</div>
                                                <div className="mt-4 text-5xl font-semibold">-</div>
                                            </div>
                                            <div className="rounded-3xl border border-white/10 bg-[#161616] p-6">
                                                <div className="text-lg text-white/60">Last visit</div>
                                                <div className="mt-4 text-3xl font-semibold">{selectedClient.lastVisit ? new Date(selectedClient.lastVisit).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Never'}</div>
                                            </div>
                                            <div className="rounded-3xl border border-white/10 bg-[#161616] p-6">
                                                <div className="text-lg text-white/60">Client type</div>
                                                <div className="mt-4 text-3xl font-semibold">{selectedClient.isRegistered ? 'Registered' : 'Guest'}</div>
                                            </div>
                                        </div>
                                    </section>
                                </div>
                            </div>
                        </aside>
                    </>
                )}

                {showFilters && (
                    <aside className="fixed right-0 top-14 bottom-0 z-40 flex w-96 flex-col border-l border-white/10 bg-[#111112] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
                        <div className="flex items-center justify-between border-b border-white/10 px-8 py-8">
                            <h3 className="text-5xl font-semibold">All filters</h3>
                            <button type="button" onClick={() => setShowFilters(false)} className="rounded-full border border-white/10 p-3 text-white/60 transition-colors hover:bg-white/6 hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="flex-1 space-y-6 px-8 py-8">
                            <section>
                                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                    <span className="text-xl">Client segments</span>
                                    <button className="text-sm text-[#8a76ff] hover:text-[#a796ff]">Edit</button>
                                </div>
                            </section>
                            <section className="border-b border-white/10 pb-6">
                                <div className="mb-4 text-xl">Client group</div>
                                <div className="space-y-3">
                                    {[
                                        ['all', 'All clients'],
                                        ['registered', 'Registered clients'],
                                        ['guest', 'Guest clients'],
                                    ].map(([value, label]) => (
                                        <label key={value} className="flex items-center gap-3 text-white/80">
                                            <input type="radio" name="segment" checked={segmentFilter === value} onChange={() => setSegmentFilter(value as typeof segmentFilter)} className="h-4 w-4" />
                                            <span>{label}</span>
                                        </label>
                                    ))}
                                </div>
                            </section>
                            <section className="border-b border-white/10 pb-6">
                                <div className="mb-4 text-xl">Gender</div>
                                <p className="text-sm text-white/45">No gender data is stored yet for clients in this app.</p>
                            </section>
                        </div>
                        <div className="flex items-center justify-between gap-4 border-t border-white/10 px-8 py-6">
                            <button type="button" onClick={() => setSegmentFilter('all')} className="rounded-full border border-white/10 px-6 py-3 text-sm text-white/75 transition-colors hover:bg-white/6">Clear filters</button>
                            <button type="button" onClick={() => setShowFilters(false)} className="rounded-full bg-white px-8 py-3 text-sm font-semibold text-black transition-colors hover:bg-white/90">Apply</button>
                        </div>
                    </aside>
                )}
            </div>
        </div>
    )
}
