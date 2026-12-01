'use client'

import Link from 'next/link'
import { Heart, Map, MapPinned, SlidersHorizontal, Star, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { MarketplaceVenue, MarketplaceViewer } from '@/lib/marketplace'
import { getMarketplaceFallbackImage } from '@/lib/marketplace-images'
import BookingAssistant from '@/components/booking/BookingAssistant'
import MarketplaceSearchBar from './MarketplaceSearchBar'
import MarketplaceHeaderActions from './MarketplaceHeaderActions'

type SearchResultsClientProps = {
    venues: MarketplaceVenue[]
    categories: string[]
    initialCategory?: string
    initialLocation?: string
    initialDate?: string
    viewer: MarketplaceViewer
}

const serviceTypes = ['Braids', 'Knotless', 'Hair Salon', 'Barber', 'Nails', 'Massage', 'Beauty Salon']

function BrandMark() {
    return (
        <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#141414] text-[20px] font-black text-white">b</div>
            <span className="text-[18px] font-black tracking-[-0.05em] text-[#141414] sm:text-[19px]">BraidBook</span>
        </div>
    )
}

function VenueCard({ venue, mode }: { venue: MarketplaceVenue; mode: 'venues' | 'professionals' }) {
    const fallbackImage = getMarketplaceFallbackImage(venue.id)
    const headline = mode === 'professionals' ? venue.subtitle : venue.name
    const subline = mode === 'professionals' ? `${venue.name} · ${venue.location}` : venue.location

    return (
        <Link href={`/book/${venue.id}`} className="group block overflow-hidden rounded-[24px]">
            <div className="relative overflow-hidden rounded-[22px] bg-[#ece7df]">
                <img
                    src={venue.image || fallbackImage}
                    alt={venue.name}
                    onError={(event) => {
                        event.currentTarget.onerror = null
                        event.currentTarget.src = fallbackImage
                    }}
                    className="aspect-[1.18/1] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <button type="button" className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(20,20,20,0.18)] text-white backdrop-blur-sm">
                    <Heart className="h-3.5 w-3.5" />
                </button>
            </div>
            <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-[17px] font-bold tracking-[-0.03em] text-[#141414]">{headline}</h3>
                    <p className="mt-1 text-[14px] text-[#65615b]">{subline}</p>
                    <p className="text-[14px] text-[#65615b]">{venue.category} • {venue.reviewsLabel}</p>
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-[15px] font-semibold text-[#141414]">
                    <Star className="h-3.5 w-3.5 fill-[#f4b400] text-[#f4b400]" />
                    {venue.rating}
                </div>
            </div>
        </Link>
    )
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`rounded-full border px-4 py-2 text-[14px] font-medium ${active ? 'border-[#141414] bg-[#141414] text-white' : 'border-[#ddd6cf] bg-white text-[#141414]'}`}
        >
            {label}
        </button>
    )
}

export default function SearchResultsClient({ venues, categories, initialCategory, initialLocation, initialDate, viewer }: SearchResultsClientProps) {
    const [activeTab, setActiveTab] = useState<'venues' | 'professionals'>('venues')
    const [showMap, setShowMap] = useState(true)
    const [showFilters, setShowFilters] = useState(false)
    const [sortBy, setSortBy] = useState<'best' | 'nearest' | 'top'>('best')
    const [selectedServiceTypes, setSelectedServiceTypes] = useState<string[]>(initialCategory && initialCategory !== 'All treatments' ? [initialCategory] : [])
    const [selectedGender, setSelectedGender] = useState<'everyone' | 'women' | 'men'>('everyone')

    const filteredVenues = useMemo(() => {
        let nextVenues = [...venues]

        if (selectedServiceTypes.length > 0) {
            nextVenues = nextVenues.filter((venue) => selectedServiceTypes.some((type) => (
                venue.categories.some((category) => category.toLowerCase().includes(type.toLowerCase()))
                || venue.category.toLowerCase().includes(type.toLowerCase())
            )))
        }

        if (initialLocation && initialLocation !== 'Current location') {
            const needle = initialLocation.toLowerCase()
            nextVenues = nextVenues.filter((venue) => `${venue.location} ${venue.addressText}`.toLowerCase().includes(needle))
        }

        if (sortBy === 'top') {
            nextVenues.sort((left, right) => right.ratingValue - left.ratingValue)
        }

        if (sortBy === 'nearest') {
            nextVenues.sort((left, right) => left.location.localeCompare(right.location))
        }

        return nextVenues
    }, [initialLocation, selectedServiceTypes, sortBy, venues])

    return (
        <main className="min-h-screen bg-white text-[#141414]">
            <nav className="border-b border-[#ece6de] px-6 py-4 lg:px-8">
                <div className="mx-auto flex max-w-330 items-center justify-between gap-6">
                    <BrandMark />
                    <div className="hidden flex-1 justify-center lg:flex">
                        <MarketplaceSearchBar
                            categories={categories}
                            initialCategory={initialCategory}
                            initialLocation={initialLocation}
                            initialDate={initialDate}
                            submitPath="/search"
                            variant="results"
                        />
                    </div>
                    <MarketplaceHeaderActions viewer={viewer} compact />
                </div>
                <div className="mx-auto mt-4 max-w-330 lg:hidden">
                    <MarketplaceSearchBar
                        categories={categories}
                        initialCategory={initialCategory}
                        initialLocation={initialLocation}
                        initialDate={initialDate}
                        submitPath="/search"
                        variant="results"
                    />
                </div>
            </nav>

            <section className="px-6 pb-4 lg:px-8">
                <div className="mx-auto max-w-330">
                    <BookingAssistant />
                </div>
            </section>

            <section className="px-6 py-8 lg:px-8">
                <div className="mx-auto max-w-330">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex gap-3">
                            <FilterChip label="Venues" active={activeTab === 'venues'} onClick={() => setActiveTab('venues')} />
                            <FilterChip label="Professionals" active={activeTab === 'professionals'} onClick={() => setActiveTab('professionals')} />
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="text-[15px] text-[#65615b]">
                                {filteredVenues.length} {activeTab === 'professionals' ? 'professionals' : 'venues'} in results
                            </span>
                            <button type="button" onClick={() => setShowFilters(true)} className="inline-flex items-center gap-2 rounded-full border border-[#ddd6cf] px-5 py-3 text-[15px] font-medium text-[#141414]">
                                <SlidersHorizontal className="h-4 w-4" /> Filters
                            </button>
                            <button type="button" onClick={() => setShowMap((current) => !current)} className="inline-flex items-center gap-2 rounded-full border border-[#ddd6cf] px-5 py-3 text-[15px] font-medium text-[#141414]">
                                <Map className="h-4 w-4" /> {showMap ? 'Hide map' : 'Show map'}
                            </button>
                        </div>
                    </div>

                    <div className={`mt-8 grid gap-8 ${showMap ? 'lg:grid-cols-[1fr_520px]' : ''}`}>
                        <div>
                            <div className="grid gap-8 md:grid-cols-2">
                                {filteredVenues.map((venue) => (
                                    <VenueCard key={venue.id} venue={venue} mode={activeTab} />
                                ))}
                            </div>
                        </div>

                        {showMap ? (
                            <div className="sticky top-6 hidden h-[530px] overflow-hidden rounded-[24px] border border-[#e5ded7] bg-[linear-gradient(180deg,#ccebd7_0%,#dff2e7_100%)] lg:block">
                                <div className="absolute left-5 top-5 z-10 rounded-full bg-white/95 px-4 py-2 text-[13px] font-semibold text-[#141414] shadow-sm">
                                    Demo map · illustrative pins only
                                </div>
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_40%,rgba(130,180,255,0.28),transparent_28%),radial-gradient(circle_at_65%_55%,rgba(64,133,242,0.2),transparent_20%),linear-gradient(90deg,rgba(255,255,255,0.4)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.4)_1px,transparent_1px)] bg-[size:auto,auto,84px_84px,84px_84px]" />
                                <div className="relative h-full w-full p-6">
                                    <button type="button" className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#141414] shadow-md">
                                        <MapPinned className="h-5 w-5" />
                                    </button>
                                    {filteredVenues.slice(0, 4).map((venue, index) => (
                                        <div
                                            key={venue.id}
                                            className="absolute flex h-10 min-w-10 items-center justify-center rounded-full bg-[#141414] px-3 text-[14px] font-semibold text-white shadow-lg"
                                            style={{ top: `${120 + index * 84}px`, left: `${260 + (index % 2) * 28}px` }}
                                        >
                                            {venue.rating}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            </section>

            {showFilters ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(20,20,20,0.32)] px-4 py-8">
                    <div className="max-h-[90vh] w-full max-w-[720px] overflow-y-auto rounded-[28px] bg-white p-8 shadow-[0_24px_60px_rgba(20,20,20,0.18)]">
                        <div className="flex items-center justify-between">
                            <h2 className="text-[24px] font-bold tracking-[-0.04em] text-[#141414]">Filters</h2>
                            <button type="button" onClick={() => setShowFilters(false)} className="rounded-full p-2 text-[#141414] hover:bg-[#f5f2ed]">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-6 rounded-full border border-[#ddd6cf] bg-[#f4f3f1] p-1">
                            <div className="grid grid-cols-2 gap-1">
                                <button type="button" className="rounded-full bg-white px-4 py-2 text-[15px] font-medium text-[#141414]">Venues</button>
                                <button type="button" className="rounded-full px-4 py-2 text-[15px] font-medium text-[#141414]">Professionals</button>
                            </div>
                        </div>

                        <div className="mt-8 border-b border-[#ede7df] pb-8">
                            <h3 className="text-[16px] font-semibold text-[#141414]">Sort by</h3>
                            <div className="mt-5 grid gap-4 md:grid-cols-3">
                                <button type="button" onClick={() => setSortBy('best')} className={`rounded-[20px] border px-5 py-6 text-center text-[15px] font-medium ${sortBy === 'best' ? 'border-[#6a5af9] bg-[#f0edff] text-[#6a5af9]' : 'border-[#ddd6cf] text-[#141414]'}`}>Best match</button>
                                <button type="button" onClick={() => setSortBy('nearest')} className={`rounded-[20px] border px-5 py-6 text-center text-[15px] font-medium ${sortBy === 'nearest' ? 'border-[#6a5af9] bg-[#f0edff] text-[#6a5af9]' : 'border-[#ddd6cf] text-[#141414]'}`}>Nearest</button>
                                <button type="button" onClick={() => setSortBy('top')} className={`rounded-[20px] border px-5 py-6 text-center text-[15px] font-medium ${sortBy === 'top' ? 'border-[#6a5af9] bg-[#f0edff] text-[#6a5af9]' : 'border-[#ddd6cf] text-[#141414]'}`}>Top rated</button>
                            </div>
                        </div>

                        <div className="mt-8 border-b border-[#ede7df] pb-8">
                            <h3 className="text-[16px] font-semibold text-[#141414]">Service type</h3>
                            <p className="mt-1 text-[14px] text-[#65615b]">Filters studios by braid categories in the demo catalog.</p>
                            <div className="mt-4 flex flex-wrap gap-3">
                                {serviceTypes.map((type) => (
                                    <FilterChip
                                        key={type}
                                        label={type}
                                        active={selectedServiceTypes.includes(type)}
                                        onClick={() => setSelectedServiceTypes((current) => current.includes(type) ? current.filter((entry) => entry !== type) : [...current, type])}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="mt-10 flex items-center gap-4 border-t border-[#ede7df] pt-6">
                            <button
                                type="button"
                                onClick={() => {
                                    setSortBy('best')
                                    setSelectedServiceTypes([])
                                    setSelectedGender('everyone')
                                }}
                                className="flex-1 rounded-full border border-[#ddd6cf] px-6 py-4 text-[16px] font-semibold text-[#141414]"
                            >
                                Clear all
                            </button>
                            <button type="button" onClick={() => setShowFilters(false)} className="flex-1 rounded-full bg-[#141414] px-6 py-4 text-[16px] font-semibold text-white">
                                Apply
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </main>
    )
}