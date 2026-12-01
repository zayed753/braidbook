'use client'

import Link from 'next/link'
import { format } from 'date-fns'
import { Clock3, ExternalLink, Globe, Heart, MapPin, Share2, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { MarketplaceVenueDetail, MarketplaceViewer } from '@/lib/marketplace'
import { getMarketplaceFallbackGallery, getMarketplaceFallbackImage } from '@/lib/marketplace-images'
import { getReviewAuthorAvatar, getReviewAuthorName } from '@/lib/marketplace-reviews'
import MarketplaceSearchBar from './MarketplaceSearchBar'
import MarketplaceHeaderActions from './MarketplaceHeaderActions'
import { formatUsdPrice } from '@/lib/currency'

type VenueDetailClientProps = {
    detail: MarketplaceVenueDetail
    categories: string[]
    viewer: MarketplaceViewer
}

const weekdayLabels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function BrandMark() {
    return (
        <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#141414] text-[20px] font-black text-white">b</div>
            <span className="text-[18px] font-black tracking-[-0.05em] text-[#141414] sm:text-[19px]">BraidBook</span>
        </div>
    )
}

function formatTimeRange(startTime: string, endTime: string) {
    const start = new Date(`1970-01-01T${startTime}`)
    const end = new Date(`1970-01-01T${endTime}`)
    return `${format(start, 'h:mm a')} - ${format(end, 'h:mm a')}`
}

export default function VenueDetailClient({ detail, categories, viewer }: VenueDetailClientProps) {
    const { venue, availability, reviews, nearbyVenues, bio } = detail
    const fallbackGallery = getMarketplaceFallbackGallery(venue.id, 3)
    const fallbackImage = getMarketplaceFallbackImage(venue.id)
    const [activeServiceCategory, setActiveServiceCategory] = useState(venue.categories[0] || 'All')
    const [showAllServices, setShowAllServices] = useState(false)
    const [showGallery, setShowGallery] = useState(false)
    const galleryImages = useMemo(() => Array.from(new Set([...venue.gallery, venue.image, ...fallbackGallery].filter(Boolean))), [fallbackGallery, venue.gallery, venue.image])
    const uniqueReviews = useMemo(() => {
        const source = reviews.length > 0 ? reviews : venue.reviewSummary
        const seen = new Set<string>()
        return source.filter((review) => {
            const author = getReviewAuthorName(review)
            if (seen.has(author)) return false
            seen.add(author)
            return true
        })
    }, [reviews, venue.reviewSummary])
    const serviceTabs = ['All', ...venue.categories]
    const visibleServices = useMemo(() => {
        const filtered = activeServiceCategory === 'All'
            ? venue.services
            : venue.services.filter((service) => service.category === activeServiceCategory)

        return showAllServices ? filtered : filtered.slice(0, 5)
    }, [activeServiceCategory, showAllServices, venue.services])

    const directionsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.addressText)}`
    const sidebarBookHref = venue.services[0]
        ? `/book/${venue.id}/select-time?service=${venue.services[0].id}`
        : '#services'

    return (
        <main className="min-h-screen bg-white text-[#141414]">
            <nav className="border-b border-[#ece6de] px-6 py-4 lg:px-8">
                <div className="mx-auto flex max-w-330 items-center justify-between gap-6">
                    <BrandMark />
                    <div className="hidden flex-1 justify-center lg:flex">
                        <MarketplaceSearchBar categories={categories} submitPath="/search" variant="results" />
                    </div>
                    <MarketplaceHeaderActions viewer={viewer} compact />
                </div>
            </nav>

            <div className="mx-auto max-w-330 px-6 py-8 lg:px-8 lg:py-10">
                <div className="text-[13px] text-[#65615b]">
                    <span>Home</span>
                    <span className="mx-2">•</span>
                    <span>{venue.category}</span>
                    <span className="mx-2">•</span>
                    <span>{venue.location}</span>
                    <span className="mx-2">•</span>
                    <span className="text-[#141414]">{venue.name}</span>
                </div>

                <div className="mt-6 flex flex-wrap items-start justify-between gap-6">
                    <div>
                        <h1 className="text-[38px] font-extrabold leading-[1.02] tracking-[-0.06em] text-[#141414] lg:text-[56px]">{venue.name}</h1>
                        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[16px] text-[#141414]">
                            <span className="font-semibold">{venue.rating}</span>
                            <div className="flex items-center gap-1 text-[#f4b400]">
                                {Array.from({ length: 5 }).map((_, index) => (
                                    <Star key={index} className="h-4 w-4 fill-current" />
                                ))}
                            </div>
                            <span className="text-[#5e5af7]">({venue.reviewCount || 19})</span>
                            <span className="text-[#79c143]">• {venue.openLabel}</span>
                            <span className="text-[#65615b]">• {venue.location}</span>
                            <a href={directionsHref} target="_blank" rel="noreferrer" className="text-[#5e5af7]">Get directions</a>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button type="button" className="flex h-14 w-14 items-center justify-center rounded-full border border-[#ddd6cf] bg-white text-[#141414]">
                            <Share2 className="h-5 w-5" />
                        </button>
                        <button type="button" className="flex h-14 w-14 items-center justify-center rounded-full border border-[#ddd6cf] bg-white text-[#141414]">
                            <Heart className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                <section id="photos" className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.48fr]">
                    <div className="overflow-hidden rounded-[28px] bg-[#ede7df]">
                        <img src={venue.gallery[0] || venue.image || fallbackGallery[0]} alt={venue.name} onError={(event) => {
                            event.currentTarget.onerror = null
                            event.currentTarget.src = fallbackGallery[0]
                        }} className="aspect-[1.42/1] w-full object-cover" />
                    </div>
                    <div className="grid gap-6">
                        <div className="overflow-hidden rounded-[28px] bg-[#ede7df]">
                            <img src={venue.gallery[1] || venue.image || fallbackGallery[1]} alt={`${venue.name} interior`} onError={(event) => {
                                event.currentTarget.onerror = null
                                event.currentTarget.src = fallbackGallery[1]
                            }} className="aspect-[1.16/1] w-full object-cover" />
                        </div>
                        <div className="relative overflow-hidden rounded-[28px] bg-[#ede7df]">
                            <img src={venue.gallery[2] || venue.image || fallbackGallery[2]} alt={`${venue.name} gallery`} onError={(event) => {
                                event.currentTarget.onerror = null
                                event.currentTarget.src = fallbackGallery[2]
                            }} className="aspect-[1.16/1] w-full object-cover" />
                            <button type="button" onClick={() => setShowGallery(true)} className="absolute bottom-4 right-4 rounded-full border border-[#ddd6cf] bg-white px-5 py-3 text-[15px] font-medium text-[#141414]">
                                See all images
                            </button>
                        </div>
                    </div>
                </section>

                <div className="sticky top-0 z-20 mt-8 border-b border-[#ece6de] bg-white/95 backdrop-blur-sm">
                    <div className="-mx-6 flex gap-6 overflow-x-auto px-6 pb-1 text-[15px] font-semibold text-[#141414] lg:mx-0 lg:px-0">
                        <a href="#photos" className="border-b-2 border-[#141414] py-4">Photos</a>
                        <a href="#services" className="py-4">Services</a>
                        <a href="#team" className="py-4">Team</a>
                        <a href="#reviews" className="py-4">Reviews</a>
                        <a href="#about" className="py-4">About</a>
                    </div>
                </div>

                <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
                    <div className="space-y-14">
                        <section id="services">
                            <h2 className="text-[28px] font-extrabold tracking-[-0.05em] text-[#141414]">Services</h2>
                            <div className="mt-6 flex flex-wrap gap-3">
                                {serviceTabs.map((tab) => (
                                    <button
                                        key={tab}
                                        type="button"
                                        onClick={() => setActiveServiceCategory(tab)}
                                        className={`rounded-full border px-5 py-2.5 text-[15px] font-medium ${activeServiceCategory === tab ? 'border-[#141414] bg-[#141414] text-white' : 'border-[#ddd6cf] bg-white text-[#141414]'}`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>

                            <div className="mt-6 space-y-4">
                                {visibleServices.map((service) => (
                                    <div key={service.id} className="rounded-3xl border border-[#e7e1d9] bg-white p-6">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h3 className="text-[21px] font-semibold tracking-[-0.03em] text-[#141414]">{service.name}</h3>
                                                <p className="mt-1 text-[15px] text-[#65615b]">{Math.floor(service.duration / 60) > 0 ? `${Math.floor(service.duration / 60)} hr` : ''}{Math.floor(service.duration / 60) > 0 && service.duration % 60 > 0 ? ', ' : ''}{service.duration % 60 > 0 ? `${service.duration % 60} min` : ''}</p>
                                                <p className="mt-4 text-[18px] font-semibold text-[#141414]">from {formatUsdPrice(service.price)}</p>
                                            </div>
                                            <Link href={`/book/${venue.id}/select-time?service=${service.id}`} className="rounded-full border border-[#d9d4cf] px-5 py-3 text-[16px] font-medium text-[#141414]">
                                                Book
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {venue.services.length > visibleServices.length ? (
                                <button type="button" onClick={() => setShowAllServices(true)} className="mt-6 rounded-full border border-[#d9d4cf] px-6 py-3 text-[16px] font-medium text-[#141414]">
                                    See all
                                </button>
                            ) : null}
                        </section>

                        <section id="team">
                            <div className="flex items-center justify-between">
                                <h2 className="text-[28px] font-extrabold tracking-[-0.05em] text-[#141414]">Team</h2>
                                <button type="button" className="text-[15px] font-medium text-[#5e5af7]">See all</button>
                            </div>
                            <div className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
                                {[venue.subtitle].filter(Boolean).map((memberName) => (
                                    <div key={memberName} className="text-center">
                                        <img src={venue.image || fallbackImage} alt={memberName} onError={(event) => {
                                            event.currentTarget.onerror = null
                                            event.currentTarget.src = fallbackImage
                                        }} className="mx-auto h-27 w-27 rounded-full object-cover" />
                                        <p className="mt-4 text-[20px] font-semibold tracking-[-0.03em] text-[#141414]">{memberName}</p>
                                        <p className="mt-1 text-[15px] text-[#65615b]">Lead braider</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section id="reviews">
                            <h2 className="text-[28px] font-extrabold tracking-[-0.05em] text-[#141414]">Reviews</h2>
                            <div className="mt-4 flex items-center gap-3 text-[#f4b400]">
                                {Array.from({ length: 5 }).map((_, index) => (
                                    <Star key={index} className="h-6 w-6 fill-current" />
                                ))}
                            </div>
                            <div className="mt-3 flex items-center gap-2 text-[17px] text-[#141414]">
                                <span className="font-semibold">{venue.rating}</span>
                                <span className="text-[#5e5af7]">({venue.reviewCount || 19})</span>
                            </div>

                            <div className="mt-8 grid gap-10 md:grid-cols-2">
                                {(uniqueReviews).map((review) => (
                                    <div key={review.id}>
                                        <div className="flex items-center gap-4">
                                            {getReviewAuthorAvatar(review) ? (
                                                <img src={getReviewAuthorAvatar(review) ?? ''} alt={getReviewAuthorName(review)} className="h-16 w-16 rounded-full object-cover" />
                                            ) : (
                                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ece9ff] text-[26px] font-bold text-[#5e5af7]">
                                                    {getReviewAuthorName(review).slice(0, 1).toUpperCase()}
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-[18px] font-semibold text-[#141414]">{getReviewAuthorName(review)}</p>
                                                <p className="text-[14px] text-[#65615b]">{format(new Date(review.created_at), 'EEE, MMM d, yyyy')}</p>
                                            </div>
                                        </div>
                                        <div className="mt-4 flex gap-1 text-[#f4b400]">
                                            {Array.from({ length: review.rating }).map((_, index) => (
                                                <Star key={index} className="h-5 w-5 fill-current" />
                                            ))}
                                        </div>
                                        <p className="mt-4 max-w-105 text-[18px] leading-normal text-[#141414]">{review.comment || 'Wonderful experience and excellent service.'}</p>
                                    </div>
                                ))}
                            </div>

                            <button type="button" className="mt-8 rounded-full border border-[#d9d4cf] px-6 py-3 text-[16px] font-medium text-[#141414]">
                                See all
                            </button>
                        </section>

                        <section id="about" className="scroll-mt-28 pb-24 sm:pb-0">
                            <h2 className="text-[28px] font-extrabold tracking-[-0.05em] text-[#141414]">About</h2>
                            <p className="mt-4 max-w-240 text-[18px] leading-[1.55] text-[#141414]">{bio}</p>

                            <div className="mt-8 overflow-hidden rounded-3xl border border-[#e4dfd9] bg-[linear-gradient(180deg,#f8fbff_0%,#eef4ff_100%)]">
                                <div className="aspect-[1.75/1] w-full bg-[radial-gradient(circle_at_30%_30%,rgba(88,164,255,0.2),transparent_18%),linear-gradient(90deg,rgba(255,255,255,0.65)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.65)_1px,transparent_1px)] bg-size-[auto,78px_78px,78px_78px]" />
                            </div>

                            <div className="mt-6 flex items-center gap-2 text-[17px] text-[#141414]">
                                <MapPin className="h-5 w-5" />
                                <span>{venue.addressText}</span>
                                <a href={directionsHref} target="_blank" rel="noreferrer" className="text-[#5e5af7]">Get directions</a>
                            </div>

                            <div className="mt-12 grid gap-10 lg:grid-cols-2">
                                <div>
                                    <h3 className="text-[24px] font-bold tracking-[-0.04em] text-[#141414]">Opening times</h3>
                                    <div className="mt-5 space-y-3">
                                        {availability.map((slot) => (
                                            <div key={slot.id} className="grid grid-cols-[1fr_auto] gap-4 text-[18px] text-[#141414]">
                                                <div className="flex items-center gap-3">
                                                    <span className="h-3.5 w-3.5 rounded-full bg-[#7ac943]" />
                                                    <span>{weekdayLabels[slot.day_of_week]}</span>
                                                </div>
                                                <span className="font-medium">{formatTimeRange(slot.start_time, slot.end_time)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-[24px] font-bold tracking-[-0.04em] text-[#141414]">Additional information</h3>
                                    <div className="mt-5 space-y-4 text-[18px] text-[#141414]">
                                        <div className="flex items-center gap-3"><Clock3 className="h-5 w-5" /> Instant confirmation</div>
                                        <div className="flex items-center gap-3"><Globe className="h-5 w-5" /> Pay by app</div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-[28px] font-extrabold tracking-[-0.05em] text-[#141414]">Venues nearby</h2>
                            <div className="mt-6 flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
                                {nearbyVenues.map((nearbyVenue) => (
                                    <Link key={nearbyVenue.id} href={`/book/${nearbyVenue.id}`} className="block min-w-71 max-w-71">
                                        <div className="relative overflow-hidden rounded-[20px] bg-[#ece7df]">
                                            <img src={nearbyVenue.image} alt={nearbyVenue.name} className="aspect-[1.15/1] w-full object-cover" />
                                            <button type="button" className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(20,20,20,0.14)] text-white backdrop-blur-sm">
                                                <Heart className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                        <div className="mt-3.5 flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="text-[16px] font-bold leading-[1.28] tracking-[-0.03em] text-[#141414]">{nearbyVenue.name}</h3>
                                                <p className="mt-1 text-[13px] leading-[1.45] text-[#65615b]">{nearbyVenue.location}</p>
                                                <p className="mt-1 text-[13px] leading-[1.45] text-[#65615b]">{nearbyVenue.category} • {nearbyVenue.reviewsLabel}</p>
                                            </div>
                                            <div className="mt-0.5 flex items-center gap-1 text-[14px] font-semibold text-[#141414]">
                                                <Star className="h-3.5 w-3.5 fill-[#f4b400] text-[#f4b400]" />
                                                {nearbyVenue.rating}
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    </div>

                    <aside className="lg:sticky lg:top-26 max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-30 max-sm:border-t max-sm:border-[#ece6de] max-sm:bg-white/95 max-sm:px-4 max-sm:py-3 max-sm:backdrop-blur-sm">
                        <div className="overflow-hidden rounded-[28px] border border-[#e7e1d9] bg-white shadow-[0_18px_42px_rgba(20,20,20,0.08)] max-sm:rounded-2xl max-sm:shadow-none">
                            <div className="p-8 max-sm:p-4">
                                <h2 className="text-[34px] font-extrabold leading-[1.05] tracking-[-0.05em] text-[#141414] max-sm:text-[22px]">{venue.name}</h2>
                                <div className="mt-5 flex items-center gap-2 text-[18px] text-[#141414]">
                                    <span className="font-semibold">{venue.rating}</span>
                                    <div className="flex items-center gap-1 text-[#f4b400]">
                                        {Array.from({ length: 5 }).map((_, index) => (
                                            <Star key={index} className="h-4 w-4 fill-current" />
                                        ))}
                                    </div>
                                    <span className="text-[#5e5af7]">({venue.reviewCount || 19})</span>
                                </div>
                                <div className="mt-5 inline-flex rounded-full bg-[#efedff] px-4 py-2 text-[15px] font-medium text-[#5e5af7]">Featured</div>
                                <Link href={sidebarBookHref} className="mt-6 flex items-center justify-center rounded-full bg-[#141414] px-6 py-4 text-[18px] font-semibold text-white max-sm:py-3.5 max-sm:text-[16px]">
                                    Book now
                                </Link>
                            </div>
                            <div className="border-t border-[#ece6de] p-8 max-sm:hidden">
                                <div className="flex items-center gap-3 text-[18px] text-[#141414]">
                                    <Clock3 className="h-5 w-5" />
                                    <span>{venue.openLabel}</span>
                                </div>
                                <div className="mt-6 flex items-start gap-3 text-[18px] text-[#141414]">
                                    <MapPin className="mt-1 h-5 w-5" />
                                    <div>
                                        <p>{venue.addressText}</p>
                                        <a href={directionsHref} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-[#5e5af7]">
                                            Get directions <ExternalLink className="h-4 w-4" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
            {showGallery ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(20,20,20,0.55)] p-6" role="dialog" aria-modal="true" aria-label="Gallery">
                    <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[28px] bg-white p-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-[22px] font-bold text-[#141414]">Studio photos</h2>
                            <button type="button" onClick={() => setShowGallery(false)} className="rounded-full px-4 py-2 text-[15px] font-medium text-[#141414] hover:bg-[#f5f2ed]">Close</button>
                        </div>
                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            {galleryImages.map((image) => (
                                <img key={image} src={image} alt={`${venue.name} gallery`} className="aspect-[4/3] w-full rounded-2xl object-cover" />
                            ))}
                        </div>
                    </div>
                </div>
            ) : null}
        </main>
    )
}