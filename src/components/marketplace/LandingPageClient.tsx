'use client'

import Link from 'next/link'
import { Globe, Heart, Star } from 'lucide-react'
import type { MarketplaceVenue, MarketplaceViewer } from '@/lib/marketplace'
import { ensureUniqueVenueImages, getMarketplaceFallbackImage } from '@/lib/marketplace-images'
import DemoEntryButtons from '@/components/demo/DemoEntryButtons'
import { DemoCustomerLink, DemoSellerLink } from '@/components/demo/DemoLinks'

const LANDING_APP_IMAGE = 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80'
import MarketplaceSearchBar from './MarketplaceSearchBar'
import MarketplaceHeaderActions from './MarketplaceHeaderActions'
import { DEMO_MARKETPLACE_CITIES, buildCitySearchHref } from '@/lib/marketplace-cities'

type LandingPageClientProps = {
    venues: MarketplaceVenue[]
    categories: string[]
    viewer: MarketplaceViewer
}

const browseCategories = ['Braids', 'Knotless', 'Hair Salon', 'Barbers', 'Beauty Salon'] as const

const sampleReviews = [
    {
        title: 'Smooth demo booking flow',
        quote: 'Sample review for UI preview — booking a knotless braid appointment felt clear from search to time selection.',
        name: 'Lucy K. (sample)',
        location: 'Brooklyn, NY (demo)',
        image: 'https://i.pravatar.cc/120?img=32',
    },
    {
        title: 'Easy studio discovery',
        quote: 'Sample review — the marketplace layout made it simple to compare demo studios and open a studio profile.',
        name: 'Dan M. (sample)',
        location: 'Los Angeles, CA (demo)',
        image: 'https://i.pravatar.cc/120?img=12',
    },
    {
        title: 'Helpful for portfolio demos',
        quote: 'Sample review — illustrates how a client might describe finding a braider in the seeded demo cities.',
        name: 'Dale R. (sample)',
        location: 'Chicago, IL (demo)',
        image: 'https://i.pravatar.cc/120?img=15',
    },
    {
        title: 'Self-care booking UX',
        quote: 'Sample review — placeholder copy for the reviews row; not from real BraidBook customers.',
        name: 'Cameron T. (sample)',
        location: 'Atlanta, GA (demo)',
        image: 'https://i.pravatar.cc/120?img=48',
    },
]

function BrandMark() {
    return (
        <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#141414] text-[20px] font-black text-white">b</div>
            <span className="text-[18px] font-black tracking-[-0.05em] text-[#141414] sm:text-[19px]">BraidBook</span>
        </div>
    )
}

function VenueCard({ venue }: { venue: MarketplaceVenue }) {
    const fallbackImage = getMarketplaceFallbackImage(venue.id)

    return (
        <Link href={`/book/${venue.id}`} className="block min-w-[284px] max-w-[284px] lg:min-w-[296px] lg:max-w-[296px]">
            <div className="relative overflow-hidden rounded-[20px] bg-[#ece7df]">
                <img
                    src={venue.image || fallbackImage}
                    alt={venue.name}
                    onError={(event) => {
                        event.currentTarget.onerror = null
                        event.currentTarget.src = fallbackImage
                    }}
                    loading="lazy"
                    className="aspect-[1.15/1] w-full object-cover"
                />
                <div className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#141414] shadow-sm">Featured</div>
                <button type="button" className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(20,20,20,0.14)] text-white backdrop-blur-sm">
                    <Heart className="h-3.5 w-3.5" />
                </button>
            </div>
            <div className="mt-3.5 flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-[16px] font-bold leading-[1.28] tracking-[-0.03em] text-[#141414]">{venue.name}</h3>
                    <p className="mt-1 text-[13px] leading-[1.45] text-[#65615b]">{venue.location}</p>
                    <p className="mt-1 text-[13px] leading-[1.45] text-[#65615b]">{venue.category} • {venue.reviewsLabel}</p>
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-[14px] font-semibold text-[#141414]">
                    <Star className="h-3.5 w-3.5 fill-[#f4b400] text-[#f4b400]" />
                    {venue.rating}
                </div>
            </div>
        </Link>
    )
}

function SectionRow({ title, venues }: { title: string; venues: MarketplaceVenue[] }) {
    if (venues.length === 0) return null

    const uniqueVenues = ensureUniqueVenueImages(venues)

    return (
        <section className="px-6 py-10 lg:px-8 lg:py-11">
            <div className="mx-auto max-w-330">
                <h2 className="text-[28px] font-extrabold tracking-[-0.05em] text-[#141414]">{title}</h2>
                <div className="mt-7 flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
                    {uniqueVenues.map((venue) => (
                        <VenueCard key={`${title}-${venue.id}`} venue={venue} />
                    ))}
                </div>
            </div>
        </section>
    )
}

function ReviewCard({ title, quote, name, location, image }: { title: string; quote: string; name: string; location: string; image: string }) {
    return (
        <article className="flex min-h-[332px] min-w-[286px] flex-col justify-between rounded-[20px] bg-[#f3f3f1] p-7 lg:min-w-0">
            <div>
                <div className="mb-7 flex gap-1 text-[#f4b400]">
                    {Array.from({ length: 5 }).map((_, index) => (
                        <Star key={index} className="h-5 w-5 fill-current" />
                    ))}
                </div>
                <h3 className="text-[18px] font-bold tracking-[-0.03em] text-[#141414]">{title}</h3>
                <p className="mt-4 max-w-[230px] text-[16px] leading-[1.45] text-[#141414]">{quote}</p>
            </div>
            <div className="mt-8 flex items-center gap-3.5">
                <img src={image} alt={name} className="h-12 w-12 rounded-full object-cover" />
                <div>
                    <p className="text-[17px] font-semibold text-[#141414]">{name}</p>
                    <p className="text-[14px] text-[#65615b]">{location}</p>
                </div>
            </div>
        </article>
    )
}

function partitionVenueSections(venues: MarketplaceVenue[]) {
    const recommended = venues.slice(0, 4)
    const remainder = venues.slice(4)

    if (remainder.length === 0) {
        return { recommended, newToBraidBook: [] as MarketplaceVenue[], trending: [] as MarketplaceVenue[] }
    }

    const splitAt = Math.ceil(remainder.length / 2)
    return {
        recommended,
        newToBraidBook: remainder.slice(0, splitAt),
        trending: remainder.slice(splitAt),
    }
}

export default function LandingPageClient({ venues, categories, viewer }: LandingPageClientProps) {
    const { recommended, newToBraidBook, trending } = partitionVenueSections(venues)
    return (
        <main className="bg-white text-[#141414]">
            <div className="hero-ambient">
                <nav className="px-6 py-4 lg:px-8 lg:py-5">
                    <div className="mx-auto flex max-w-330 items-center justify-between gap-6">
                        <BrandMark />
                        <div className="hidden sm:block">
                            <MarketplaceHeaderActions viewer={viewer} />
                        </div>
                        <div className="sm:hidden">
                            <MarketplaceHeaderActions viewer={viewer} compact />
                        </div>
                    </div>
                </nav>

                <section className="px-6 pb-16 pt-14 lg:px-8 lg:pb-24 lg:pt-16">
                    <div className="mx-auto max-w-330 text-center">
                        <h1 className="mx-auto max-w-[860px] text-[38px] font-extrabold leading-[1.02] tracking-[-0.065em] text-[#141414] sm:text-[50px] lg:text-[64px]">
                            Book local self-care services
                        </h1>
                        <p className="mx-auto mt-5 max-w-[900px] text-[17px] leading-[1.45] tracking-[-0.03em] text-[#2a2725] lg:text-[18px]">
                            Explore braiders and protective styling studios in the US demo marketplace — seeded sample data, not a live marketplace.
                        </p>

                        <MarketplaceSearchBar categories={categories} variant="hero" submitPath="/search" />

                        <p className="mt-10 text-[16px] font-semibold tracking-[-0.03em] text-[#65615b] lg:text-[17px]">
                            Demo marketplace · sample studios across Brooklyn, LA, Chicago & more
                        </p>

                        <div className="mt-8 flex justify-center">
                            <DemoEntryButtons />
                        </div>
                    </div>
                </section>
            </div>

            <div className="section-ambient">
                <SectionRow title="Recommended" venues={recommended} />
                <SectionRow title="New to BraidBook" venues={newToBraidBook} />
                <SectionRow title="Trending" venues={trending} />
            </div>

            <section className="px-6 py-16 lg:px-8 lg:py-20">
                <div className="mx-auto max-w-330">
                    <h2 className="text-[28px] font-extrabold tracking-[-0.05em] text-[#141414]">Sample demo reviews</h2>
                    <p className="mt-2 max-w-[640px] text-[15px] leading-[1.45] text-[#65615b]">
                        Fictional quotes for layout preview only — not verified customer feedback.
                    </p>
                    <div className="mt-7 grid gap-5 lg:grid-cols-4">
                        {sampleReviews.map((review) => (
                            <ReviewCard key={review.name} {...review} />
                        ))}
                    </div>
                </div>
            </section>

            <section className="px-6 py-18 text-center lg:px-8 lg:py-24">
                <div className="mx-auto max-w-330">
                    <h2 className="text-[38px] font-extrabold leading-[1.03] tracking-[-0.06em] text-[#141414] sm:text-[48px] lg:text-[56px]">
                        Demo marketplace at a glance
                    </h2>
                    <p className="mx-auto mt-4 max-w-[760px] text-[18px] leading-[1.42] tracking-[-0.03em] text-[#65615b] lg:text-[20px]">
                        Illustrative demo metrics below — not live production totals.
                    </p>

                    <p className="mt-24 text-[16px] font-medium tracking-[-0.03em] text-[#141414]">Sample marketplace activity</p>

                    <div className="mt-14 grid gap-8 lg:grid-cols-3">
                        <div>
                            <p className="text-[48px] font-extrabold tracking-[-0.06em] text-[#141414] lg:text-[58px]">6</p>
                            <p className="mt-2 text-[18px] tracking-[-0.03em] text-[#141414] lg:text-[20px]">demo braider studios</p>
                        </div>
                        <div>
                            <p className="text-[48px] font-extrabold tracking-[-0.06em] text-[#141414] lg:text-[58px]">6</p>
                            <p className="mt-2 text-[18px] tracking-[-0.03em] text-[#141414] lg:text-[20px]">US cities in seed data</p>
                        </div>
                        <div>
                            <p className="text-[48px] font-extrabold tracking-[-0.06em] text-[#141414] lg:text-[58px]">USD</p>
                            <p className="mt-2 text-[18px] tracking-[-0.03em] text-[#141414] lg:text-[20px]">consistent pricing in demo</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="business-ambient overflow-hidden border-y border-[#f0ece7] px-6 py-12 lg:px-8 lg:py-18">
                <div className="mx-auto grid max-w-330 gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
                    <div>
                        <h2 className="max-w-[430px] text-[40px] font-extrabold leading-[0.98] tracking-[-0.06em] text-[#141414] sm:text-[48px] lg:text-[58px]">
                            BraidBook for business
                        </h2>
                        <p className="mt-6 max-w-[500px] text-[18px] leading-[1.42] tracking-[-0.03em] text-[#141414] lg:text-[20px]">
                            Explore the braider dashboard, calendar, and booking flows in this portfolio build — seeded demo data and Stripe test mode.
                        </p>
                        <DemoSellerLink className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#141414] px-6 py-3 text-[16px] font-semibold text-white">
                            Try seller demo
                        </DemoSellerLink>
                    </div>

                    <div className="relative min-h-[620px] lg:min-h-[680px]">
                        <div className="absolute inset-x-10 top-0 overflow-hidden rounded-[38px] border-[3px] border-[#202020] bg-white shadow-[0_24px_54px_rgba(20,20,20,0.08)]">
                            <img src={LANDING_APP_IMAGE} alt="BraidBook business software preview" className="h-full w-full object-cover" />
                        </div>
                        <div className="absolute bottom-0 left-0 w-[42%] overflow-hidden rounded-[34px] border-[3px] border-[#202020] bg-white shadow-[0_24px_54px_rgba(20,20,20,0.08)]">
                            <img src={venues[0]?.image || getMarketplaceFallbackImage('landing-venue')} alt="Salon preview" className="aspect-[0.68/1] w-full object-cover" />
                        </div>
                    </div>
                </div>
            </section>

            <section className="px-6 py-16 lg:px-8 lg:py-20">
                <div className="mx-auto max-w-330">
                    <h2 className="text-[28px] font-extrabold tracking-[-0.05em] text-[#141414]">Browse by city</h2>
                    <p className="mt-2 text-[15px] text-[#65615b]">Only cities included in the BraidBook demo seed.</p>
                    <div className="mt-7 flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                        {DEMO_MARKETPLACE_CITIES.map((entry, index) => (
                            <Link
                                key={entry.city}
                                href={buildCitySearchHref(entry.city)}
                                className={`rounded-full border px-5 py-2.5 text-[15px] font-medium whitespace-nowrap ${index === 0 ? 'border-[#141414] bg-[#141414] text-white' : 'border-[#d9d4cf] bg-white text-[#141414]'}`}
                            >
                                {entry.city}, {entry.region}
                            </Link>
                        ))}
                    </div>

                    <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {DEMO_MARKETPLACE_CITIES.map((entry) => (
                            <div key={entry.city}>
                                <h3 className="text-[17px] font-semibold text-[#141414]">{entry.city}, {entry.region}</h3>
                                <div className="mt-5 space-y-4">
                                    {browseCategories.map((category) => (
                                        <Link
                                            key={`${entry.city}-${category}`}
                                            href={buildCitySearchHref(entry.city, category)}
                                            className="block text-[15px] leading-[1.45] text-[#141414] hover:underline"
                                        >
                                            {category} in {entry.city}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <footer className="border-t border-[#ebe7e2] bg-[#f3f3f1] px-6 py-14 lg:px-8 lg:py-16">
                <div className="mx-auto max-w-330">
                    <div className="grid gap-10 lg:grid-cols-[1.2fr_repeat(4,1fr)]">
                        <div>
                            <BrandMark />
                            <DemoCustomerLink className="mt-10 inline-flex items-center justify-center rounded-full border border-[#d9d4cf] bg-white px-5 py-3 text-[16px] font-semibold text-[#141414] shadow-[0_8px_16px_rgba(20,20,20,0.03)] hover:bg-[#faf8f5]">
                                Try demo customer
                            </DemoCustomerLink>
                        </div>

                        <div>
                            <h3 className="text-[17px] font-bold tracking-[-0.03em] text-[#141414]">About BraidBook</h3>
                            <div className="mt-5 space-y-4 text-[15px] text-[#141414]">
                                <Link href="/careers" className="block">Careers</Link>
                                <Link href="/support" className="block">Help and support</Link>
                                <Link href="/blog" className="block">Blog</Link>
                                <Link href="/search" className="block">Sitemap</Link>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-[17px] font-bold tracking-[-0.03em] text-[#141414]">For business</h3>
                            <div className="mt-5 space-y-4 text-[15px] text-[#141414]">
                                <DemoSellerLink className="block text-left">For partners</DemoSellerLink>
                                <Link href="/pricing" className="block">Pricing</Link>
                                <Link href="/support" className="block">Support</Link>
                                <Link href="/support" className="block">Status</Link>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-[17px] font-bold tracking-[-0.03em] text-[#141414]">Legal</h3>
                            <div className="mt-5 space-y-4 text-[15px] text-[#141414]">
                                <Link href="/privacy" className="block">Privacy Policy</Link>
                                <Link href="/terms" className="block">Terms of service</Link>
                                <Link href="/terms" className="block">Terms of use</Link>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-[17px] font-bold tracking-[-0.03em] text-[#141414]">Project</h3>
                            <div className="mt-5 space-y-4 text-[15px] text-[#141414]">
                                <a
                                    href="https://www.upwork.com/freelancers/~01b39c24cebae73e53"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block hover:underline"
                                >
                                    Built by Zayed Khan
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 flex flex-col gap-6 border-t border-[#e4dfda] pt-8 text-[15px] text-[#141414] lg:flex-row lg:items-center lg:justify-between">
                        <button type="button" className="flex items-center gap-2 font-medium">
                            <Globe className="h-4 w-4" /> English (US)
                        </button>
                        <p>© 2026 BraidBook Ltd</p>
                    </div>
                </div>
            </footer>
        </main>
    )
}