'use client'

import { formatUsd } from '@/lib/currency'

import { useMemo, useState } from 'react'
import { ArrowDownUp, ChevronDown, ChevronLeft, Download, Filter, Link2, Loader2, Package, Plus, Search, Settings, Shapes, Trash2, Truck, X } from 'lucide-react'
import { toast } from 'sonner'
import type { ServiceDrawerSection } from '../drawers/ServicesDrawer'

interface Service {
    id: string
    name: string
    description: string | null
    price: number
    duration: number
    category: string | null
    is_active: boolean
}

interface ServicesPageProps {
    activeSection: ServiceDrawerSection
    initialServices: Service[]
    onAddService: (data: FormData) => Promise<{ success: boolean; error?: string; data?: Service }>
    onDeleteService: (id: string) => Promise<{ success: boolean; error?: string }>
}

export default function ServicesPage({ activeSection, initialServices, onAddService, onDeleteService }: ServicesPageProps) {
    const [services, setServices] = useState<Service[]>(initialServices)
    const [showAddForm, setShowAddForm] = useState(false)
    const [showAddCategory, setShowAddCategory] = useState(false)
    const [showAddMenu, setShowAddMenu] = useState(false)
    const [showOptionsMenu, setShowOptionsMenu] = useState(false)
    const [showActionsMenu, setShowActionsMenu] = useState(false)
    const [showStockOrderOptions, setShowStockOrderOptions] = useState(false)
    const [showSupplierForm, setShowSupplierForm] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [customCategories, setCustomCategories] = useState<string[]>([])
    const [suppliers, setSuppliers] = useState<Array<{ id: string; name: string; description: string }>>([])
    const [loading, setLoading] = useState(false)
    const [categoryDraft, setCategoryDraft] = useState({ name: '', description: '', color: 'Blue' })

    const categories = useMemo(() => {
        const base = Array.from(new Set(services.map((service) => service.category).filter(Boolean) as string[]))
        return ['all', ...base, ...customCategories.filter((category) => !base.includes(category))]
    }, [customCategories, services])

    const filteredServices = useMemo(() => services.filter((service) => {
        const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase())
            || service.description?.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory = selectedCategory === 'all' || (service.category || 'Uncategorized') === selectedCategory
        return matchesSearch && matchesCategory
    }), [searchQuery, selectedCategory, services])

    const serviceCounts = useMemo(() => categories.reduce<Record<string, number>>((accumulator, category) => {
        accumulator[category] = category === 'all'
            ? services.length
            : services.filter((service) => (service.category || 'Uncategorized') === category).length
        return accumulator
    }, {}), [categories, services])

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        const result = await onAddService(formData)
        if (result.success) {
            setShowAddForm(false)
            if (result.data) {
                setServices((current) => [result.data as Service, ...current])
            }
            setSearchQuery('')
        } else {
            toast.error(result.error ?? 'Could not save service')
        }
        setLoading(false)
    }

    async function handleDelete(id: string) {
        if (!confirm('Delete this service?')) return
        setLoading(true)
        const result = await onDeleteService(id)
        if (result.success) {
            setServices(services.filter(s => s.id !== id))
        } else {
            toast.error(result.error ?? 'Could not save service')
        }
        setLoading(false)
    }

    function handleAddCategorySubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        if (!categoryDraft.name.trim()) return
        setCustomCategories((current) => current.includes(categoryDraft.name.trim()) ? current : [...current, categoryDraft.name.trim()])
        setSelectedCategory(categoryDraft.name.trim())
        setCategoryDraft({ name: '', description: '', color: 'Blue' })
        setShowAddCategory(false)
    }

    function handleAddSupplierSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const name = String(formData.get('supplier_name') || '').trim()
        const description = String(formData.get('supplier_description') || '').trim()
        if (!name) return
        setSuppliers((current) => [{ id: crypto.randomUUID(), name, description }, ...current])
        setShowSupplierForm(false)
    }

    const renderPromoPanel = (title: string, description: string, accent: string) => (
        <div className={`relative overflow-hidden rounded-[36px] border border-white/10 bg-[radial-gradient(circle_at_top_right,${accent}_0%,transparent_38%),linear-gradient(90deg,#121212_0%,#121212_52%,rgba(111,92,255,0.18)_100%)] p-12`}>
            <span className="inline-flex rounded-full bg-[#244a18] px-4 py-2 text-sm text-[#93ff63]">Free to use</span>
            <div className="mt-6 max-w-3xl">
                <h2 className="text-6xl font-semibold tracking-tight">{title}</h2>
                <p className="mt-6 max-w-2xl text-2xl leading-10 text-white/72">{description}</p>
                <ul className="mt-8 space-y-4 text-lg text-white/78">
                    <li>Start with a clean workspace layout that matches the catalog screens.</li>
                    <li>Track retail add-ons alongside your braid services in one place.</li>
                    <li>Keep navigation consistent with the service menu experience.</li>
                </ul>
                <div className="mt-10 flex items-center gap-6">
                    <button className="rounded-full bg-white px-10 py-4 text-lg font-semibold text-black">Start now</button>
                    <button className="text-lg text-white/78 hover:text-white">Learn more</button>
                </div>
            </div>
            <div className="absolute right-12 top-12 hidden h-135 w-85 rounded-[30px] border border-white/15 bg-white/90 p-6 text-black lg:block">
                <div className="text-3xl font-semibold">Preview</div>
                <div className="mt-8 grid grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map((item) => (
                        <div key={item} className="rounded-2xl bg-black/5 p-4">
                            <div className="h-28 rounded-xl bg-linear-to-br from-white to-black/10" />
                            <div className="mt-3 h-4 w-20 rounded-full bg-black/10" />
                            <div className="mt-2 h-3 w-14 rounded-full bg-black/10" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )

    const renderServiceMenu = () => (
        <>
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-6">
                    <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white/70 transition-colors hover:bg-white/5">
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-5xl font-semibold tracking-tight">Service menu</h1>
                        <p className="mt-3 text-lg text-white/60">View and manage the services offered by your business. <span className="text-[#8a76ff]">Learn more</span></p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <button type="button" onClick={() => setShowOptionsMenu((current) => !current)} className="rounded-full border border-white/10 bg-[#171717] px-6 py-3 text-lg text-white transition-colors hover:bg-white/5">Options <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                        {showOptionsMenu && (
                            <>
                                <button type="button" className="fixed inset-0 z-10" onClick={() => setShowOptionsMenu(false)} aria-label="Close options menu" />
                                <div className="absolute right-0 top-full z-20 mt-3 w-64 rounded-3xl border border-white/10 bg-[#1a1a1a] p-3 shadow-[0_18px_48px_rgba(0,0,0,0.48)]">
                                    {[
                                        { label: 'Quick booking link', icon: Link2 },
                                        { label: 'Set menu order', icon: ArrowDownUp },
                                        { label: 'Set booking sequence', icon: ArrowDownUp },
                                        { label: 'Settings', icon: Settings },
                                        { label: 'Download PDF', icon: Download },
                                        { label: 'Download Excel', icon: Download },
                                        { label: 'Download CSV', icon: Download },
                                    ].map((item, index) => (
                                        <button key={item.label} type="button" className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-white/85 transition-colors hover:bg-white/6 ${index === 4 ? 'mt-2 border-t border-white/10 pt-5' : ''}`}>
                                            <item.icon className="h-4 w-4 text-white/45" />{item.label}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                    <div className="relative">
                        <button type="button" onClick={() => setShowAddMenu((current) => !current)} className="rounded-full bg-white px-6 py-3 text-lg font-medium text-black">Add <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                        {showAddMenu && (
                            <>
                                <button type="button" className="fixed inset-0 z-10" onClick={() => setShowAddMenu(false)} aria-label="Close add menu" />
                                <div className="absolute right-0 top-full z-20 mt-3 w-56 rounded-3xl border border-white/10 bg-[#1a1a1a] p-3 shadow-[0_18px_48px_rgba(0,0,0,0.48)]">
                                    <button type="button" onClick={() => { setShowAddMenu(false); setShowAddForm(true) }} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-white/85 transition-colors hover:bg-white/6"><Plus className="h-4 w-4 text-white/45" />Add service</button>
                                    <button type="button" onClick={() => { setShowAddMenu(false); setShowAddCategory(true) }} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-white/85 transition-colors hover:bg-white/6"><Shapes className="h-4 w-4 text-white/45" />Add category</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-8 rounded-[28px] border border-white/10 bg-[#151515] p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="relative min-w-70">
                            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/35" />
                            <input type="text" placeholder="Search service name" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="w-full rounded-full border border-white/10 bg-[#101010] py-3 pl-12 pr-4 text-white outline-none placeholder:text-white/35" />
                        </div>
                        <button type="button" className="rounded-full border border-white/10 bg-[#171717] px-5 py-3 text-lg text-white transition-colors hover:bg-white/5"><Filter className="mr-2 inline h-4 w-4" />Filters</button>
                    </div>
                    <button type="button" className="rounded-full border border-white/10 bg-[#171717] px-5 py-3 text-lg text-white transition-colors hover:bg-white/5"><ArrowDownUp className="mr-2 inline h-4 w-4" />Manage order</button>
                </div>
            </div>

            <div className="mt-8 grid gap-8 xl:grid-cols-[320px_minmax(0,1fr)]">
                <div className="rounded-[30px] border border-white/10 bg-[#151515] p-8">
                    <div className="text-4xl font-semibold">Categories</div>
                    <div className="mt-6 space-y-3">
                        {categories.map((category) => {
                            const label = category === 'all' ? 'All categories' : category
                            const active = selectedCategory === category
                            return (
                                <button key={category} type="button" onClick={() => setSelectedCategory(category)} className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left transition-colors ${active ? 'bg-[#2b255f] text-white' : 'text-white/80 hover:bg-white/5'}`}>
                                    <span>{label}</span>
                                    <span className="rounded-full border border-white/15 px-2 py-0.5 text-sm">{serviceCounts[category] || 0}</span>
                                </button>
                            )
                        })}
                    </div>
                    <button type="button" onClick={() => setShowAddCategory(true)} className="mt-6 text-lg text-[#8a76ff] hover:text-[#a796ff]">Add category</button>
                </div>

                <div>
                    <div className="mb-5 flex items-center justify-between gap-4">
                        <h2 className="text-4xl font-semibold">{selectedCategory === 'all' ? 'All services' : selectedCategory}</h2>
                        <div className="relative">
                            <button type="button" onClick={() => setShowActionsMenu((current) => !current)} className="rounded-full border border-white/10 bg-[#171717] px-5 py-3 text-lg text-white transition-colors hover:bg-white/5">Actions <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                            {showActionsMenu && (
                                <>
                                    <button type="button" className="fixed inset-0 z-10" onClick={() => setShowActionsMenu(false)} aria-label="Close actions menu" />
                                    <div className="absolute right-0 top-full z-20 mt-3 w-56 rounded-3xl border border-white/10 bg-[#1a1a1a] p-3 shadow-[0_18px_48px_rgba(0,0,0,0.48)]">
                                        <button type="button" className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-white/85 transition-colors hover:bg-white/6">Edit</button>
                                        <button type="button" onClick={() => { setShowActionsMenu(false); setShowAddForm(true) }} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-white/85 transition-colors hover:bg-white/6">Add service</button>
                                        <button type="button" className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-white/85 transition-colors hover:bg-white/6">Add bundle</button>
                                        <button type="button" className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-white/85 transition-colors hover:bg-white/6">Archive</button>
                                        <button type="button" className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-red-400 transition-colors hover:bg-red-500/10">Permanently delete</button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="space-y-4">
                        {filteredServices.length === 0 ? (
                            <div className="rounded-[30px] border border-dashed border-white/10 bg-[#121212] px-10 py-20 text-center text-white/55">No services found for this section yet.</div>
                        ) : (
                            filteredServices.map((service) => (
                                <div key={service.id} className="flex items-center justify-between rounded-[28px] border border-white/10 border-l-[6px] border-l-[#69d0ff] bg-[#171717] px-6 py-6">
                                    <div>
                                        <div className="text-3xl font-medium text-white">{service.name}</div>
                                        <div className="mt-2 text-xl text-white/60">{service.duration} min</div>
                                        {service.description && <div className="mt-2 max-w-2xl text-sm text-white/45">{service.description}</div>}
                                    </div>
                                    <div className="flex items-center gap-5">
                                        <div className="text-2xl font-medium text-white">{formatUsd(service.price)}</div>
                                        <button type="button" onClick={() => handleDelete(service.id)} className="rounded-full p-2 text-white/55 transition-colors hover:bg-red-500/10 hover:text-red-400"><Trash2 className="h-5 w-5" /></button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </>
    )

    const renderSectionContent = () => {
        if (activeSection === 'service-menu') return renderServiceMenu()
        if (activeSection === 'memberships') return renderPromoPanel('Manage multi-session memberships', 'Boost your revenue by combining multiple treatments into a membership and turn your clients into regulars.', '#7d5cff')
        if (activeSection === 'products') return renderPromoPanel('Manage your inventory with product list', 'Manage inventory and stock levels for easy ordering, tracking and selling from the same dashboard.', '#7d5cff')
        if (activeSection === 'stocktakes') return renderPromoPanel('Track and record your product stock', 'Manage and track your product inventory down to the item, view trends and insights with powerful reports.', '#4a7dff')
        if (activeSection === 'stock-orders') {
            return (
                <div>
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-5xl font-semibold tracking-tight">Stock orders</h1>
                                <span className="rounded-full border border-white/10 px-3 py-1 text-sm text-white/65">0</span>
                            </div>
                            <p className="mt-3 text-lg text-white/60">Add and manage your stock orders. <span className="text-[#8a76ff]">Learn more</span></p>
                        </div>
                        <div className="relative">
                            <button type="button" onClick={() => setShowStockOrderOptions((current) => !current)} className="rounded-full border border-white/10 bg-[#171717] px-6 py-3 text-lg text-white transition-colors hover:bg-white/5">Options <ChevronDown className="ml-2 inline h-4 w-4" /></button>
                            {showStockOrderOptions && (
                                <>
                                    <button type="button" className="fixed inset-0 z-10" onClick={() => setShowStockOrderOptions(false)} aria-label="Close stock order options" />
                                    <div className="absolute right-0 top-full z-20 mt-3 w-56 rounded-3xl border border-white/10 bg-[#1a1a1a] p-3 shadow-[0_18px_48px_rgba(0,0,0,0.48)]">
                                        <button type="button" className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-white/85 transition-colors hover:bg-white/6"><Package className="h-4 w-4 text-white/45" />Manage products</button>
                                        <button type="button" className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-white/85 transition-colors hover:bg-white/6"><Truck className="h-4 w-4 text-white/45" />Manage suppliers</button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="mt-8 flex min-h-105 flex-col items-center justify-center rounded-[30px] border border-white/10 bg-[#121212] text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5"><Package className="h-8 w-8 text-[#8a76ff]" /></div>
                        <div className="mt-8 text-4xl font-semibold">No products created yet</div>
                        <p className="mt-3 max-w-xl text-lg text-white/60">Add products in minutes and start creating stock orders.</p>
                        <button type="button" className="mt-8 rounded-full border border-white/10 px-8 py-3 text-lg text-white/80 transition-colors hover:bg-white/5">Learn more</button>
                    </div>
                </div>
            )
        }

        if (showSupplierForm) {
            return (
                <form onSubmit={handleAddSupplierSubmit} className="mx-auto max-w-4xl">
                    <div className="flex items-center justify-end gap-4">
                        <button type="button" onClick={() => setShowSupplierForm(false)} className="rounded-full border border-white/10 px-8 py-4 text-lg text-white/80 transition-colors hover:bg-white/5">Close</button>
                        <button type="submit" className="rounded-full bg-white px-8 py-4 text-lg font-semibold text-black">Save</button>
                    </div>
                    <div className="mt-8 text-6xl font-semibold tracking-tight">Add a new supplier</div>
                    <div className="mt-12 space-y-10 rounded-[30px] border border-white/10 bg-[#151515] p-10">
                        <div>
                            <h2 className="text-4xl font-semibold">Supplier details</h2>
                            <div className="mt-8 space-y-6">
                                <label className="block"><span className="mb-2 block text-sm text-white/65">Supplier name</span><input name="supplier_name" placeholder="e.g. L'Oreal" className="w-full rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none" /></label>
                                <label className="block"><span className="mb-2 block text-sm text-white/65">Supplier description</span><textarea name="supplier_description" rows={4} placeholder="e.g. Local provider of hair products" className="w-full rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none" /></label>
                            </div>
                        </div>
                        <div className="border-t border-white/10 pt-10">
                            <h2 className="text-4xl font-semibold">Contact info</h2>
                            <div className="mt-8 grid gap-6 md:grid-cols-2">
                                <input placeholder="First name" className="rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none" />
                                <input placeholder="Last name" className="rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none" />
                                <input placeholder="Email" className="rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none" />
                                <input placeholder="Phone" className="rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none" />
                            </div>
                        </div>
                        <div className="border-t border-white/10 pt-10">
                            <h2 className="text-4xl font-semibold">Physical address</h2>
                            <div className="mt-8 grid gap-6 md:grid-cols-2">
                                <input placeholder="Street" className="rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none md:col-span-2" />
                                <input placeholder="Suburb" className="rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none md:col-span-2" />
                                <input placeholder="City" className="rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none" />
                                <input placeholder="State" className="rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none" />
                                <input placeholder="Zip / Postal code" className="rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none md:col-span-2" />
                                <input value="Bangladesh" readOnly className="rounded-2xl border border-white/10 bg-[#101010] px-4 py-4 outline-none md:col-span-2" />
                            </div>
                        </div>
                    </div>
                </form>
            )
        }

        return (
            <div>
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-5xl font-semibold tracking-tight">Suppliers</h1>
                            <span className="rounded-full border border-white/10 px-3 py-1 text-sm text-white/65">{suppliers.length}</span>
                        </div>
                        <p className="mt-3 text-lg text-white/60">Add and manage details of your suppliers. <span className="text-[#8a76ff]">Learn more</span></p>
                    </div>
                    <button type="button" onClick={() => setShowSupplierForm(true)} className="rounded-full bg-white px-8 py-4 text-lg font-semibold text-black">Add</button>
                </div>
                <div className="mt-8 flex min-h-105 flex-col items-center justify-center rounded-[30px] border border-white/10 bg-[#121212] text-center">
                    {suppliers.length === 0 ? (
                        <>
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5"><Truck className="h-8 w-8 text-[#8a76ff]" /></div>
                            <div className="mt-8 text-4xl font-semibold">No suppliers yet</div>
                            <p className="mt-3 max-w-xl text-lg text-white/60">Click here to add a supplier now.</p>
                        </>
                    ) : (
                        <div className="w-full max-w-3xl space-y-4 px-8">
                            {suppliers.map((supplier) => (
                                <div key={supplier.id} className="rounded-3xl border border-white/10 bg-[#151515] px-6 py-5 text-left">
                                    <div className="text-2xl font-medium">{supplier.name}</div>
                                    <div className="mt-2 text-white/55">{supplier.description || 'No description yet.'}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-1 overflow-hidden bg-[#0f0f10] text-white">
            <div className="min-w-0 flex-1 overflow-y-auto p-8">
                {renderSectionContent()}
            </div>

            {showAddForm && (
                <div className="fixed inset-0 z-40 bg-black/45" onClick={() => setShowAddForm(false)}>
                    <form onSubmit={handleSubmit} className="absolute left-1/2 top-1/2 z-50 w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 rounded-4xl border border-white/10 bg-[#0f0f10] p-10 shadow-[0_28px_80px_rgba(0,0,0,0.55)]" onClick={(event) => event.stopPropagation()}>
                        <button type="button" onClick={() => setShowAddForm(false)} className="absolute right-6 top-6 rounded-full p-2 text-white/60 transition-colors hover:bg-white/8 hover:text-white"><X className="h-5 w-5" /></button>
                        <h2 className="text-5xl font-semibold">Add service</h2>
                        <div className="mt-10 grid gap-5 md:grid-cols-2">
                            <label className="block"><span className="mb-2 block text-sm text-white/65">Service name</span><input name="name" required placeholder="e.g. Knotless Braids (Medium)" className="w-full rounded-2xl border border-white/10 bg-[#171717] px-4 py-4 outline-none" /></label>
                            <label className="block"><span className="mb-2 block text-sm text-white/65">Category</span><select name="category" className="w-full rounded-2xl border border-white/10 bg-[#171717] px-4 py-4 outline-none"><option value="">Select category</option>{categories.filter((category) => category !== 'all').map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
                            <label className="block"><span className="mb-2 block text-sm text-white/65">Price</span><input name="price" type="number" step="0.01" required placeholder="150.00" className="w-full rounded-2xl border border-white/10 bg-[#171717] px-4 py-4 outline-none" /></label>
                            <label className="block"><span className="mb-2 block text-sm text-white/65">Duration (minutes)</span><input name="duration" type="number" required placeholder="180" className="w-full rounded-2xl border border-white/10 bg-[#171717] px-4 py-4 outline-none" /></label>
                            <label className="block md:col-span-2"><span className="mb-2 block text-sm text-white/65">Description</span><textarea name="description" rows={4} placeholder="What's included in this service?" className="w-full rounded-2xl border border-white/10 bg-[#171717] px-4 py-4 outline-none" /></label>
                        </div>
                        <div className="mt-8 flex items-center justify-end gap-4">
                            <button type="button" onClick={() => setShowAddForm(false)} className="rounded-full border border-white/10 px-8 py-4 text-lg text-white/80 transition-colors hover:bg-white/5">Cancel</button>
                            <button type="submit" disabled={loading} className="rounded-full bg-white px-8 py-4 text-lg font-semibold text-black disabled:opacity-50">{loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Add'}</button>
                        </div>
                    </form>
                </div>
            )}

            {showAddCategory && (
                <div className="fixed inset-0 z-40 bg-black/45" onClick={() => setShowAddCategory(false)}>
                    <form onSubmit={handleAddCategorySubmit} className="absolute left-1/2 top-1/2 z-50 w-full max-w-3xl -translate-x-1/2 -translate-y-1/2 rounded-4xl border border-white/10 bg-[#0f0f10] p-10 shadow-[0_28px_80px_rgba(0,0,0,0.55)]" onClick={(event) => event.stopPropagation()}>
                        <button type="button" onClick={() => setShowAddCategory(false)} className="absolute right-6 top-6 rounded-full p-2 text-white/60 transition-colors hover:bg-white/8 hover:text-white"><X className="h-5 w-5" /></button>
                        <h2 className="text-5xl font-semibold">Add category</h2>
                        <div className="mt-10 grid gap-5 md:grid-cols-2">
                            <label className="block"><span className="mb-2 block text-sm text-white/65">Category name</span><input value={categoryDraft.name} onChange={(event) => setCategoryDraft((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Hair Services" className="w-full rounded-2xl border border-white/10 bg-[#171717] px-4 py-4 outline-none" /></label>
                            <label className="block"><span className="mb-2 block text-sm text-white/65">Appointment color</span><select value={categoryDraft.color} onChange={(event) => setCategoryDraft((current) => ({ ...current, color: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-[#171717] px-4 py-4 outline-none"><option>Blue</option><option>Purple</option><option>Teal</option><option>Pink</option></select></label>
                            <label className="block md:col-span-2"><span className="mb-2 block text-sm text-white/65">Description</span><textarea value={categoryDraft.description} onChange={(event) => setCategoryDraft((current) => ({ ...current, description: event.target.value }))} rows={5} className="w-full rounded-2xl border border-white/10 bg-[#171717] px-4 py-4 outline-none" /></label>
                        </div>
                        <div className="mt-8 flex items-center justify-end gap-4">
                            <button type="button" onClick={() => setShowAddCategory(false)} className="rounded-full border border-white/10 px-8 py-4 text-lg text-white/80 transition-colors hover:bg-white/5">Cancel</button>
                            <button type="submit" className="rounded-full bg-white px-8 py-4 text-lg font-semibold text-black">Add</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    )
}
