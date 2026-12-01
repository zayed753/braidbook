import type { MarketplaceVenue, MarketplaceVenueDetail } from '@/lib/marketplace'
import { getMarketplaceFallbackGallery, getMarketplaceFallbackImage } from '@/lib/marketplace-images'

type DemoVenueDef = {
    id: string
    name: string
    subtitle: string
    location: string
    city: string
    category: string
    categories: string[]
    bio: string
    services: Array<{
        id: string
        name: string
        description: string
        price: number
        duration: number
        category: string
    }>
    reviewCount: number
    rating: number
}

const DEMO_VENUES: DemoVenueDef[] = [
    {
        id: 'demo-braider-emma',
        name: 'Emma Crown Braids Studio',
        subtitle: 'Emma Collins',
        location: 'Brooklyn, NY',
        city: 'Brooklyn',
        category: 'Braids',
        categories: ['Braids', 'Knotless', 'Kids braids'],
        bio: 'Protective styling studio specialising in knotless braids, stitch braids and custom scalp care.',
        services: [
            { id: 'demo-svc-emma-1', name: 'Knotless Braids (Medium)', description: 'Includes hair, wash and blow dry.', price: 180, duration: 180, category: 'Knotless' },
            { id: 'demo-svc-emma-2', name: 'Box Braids (Large)', description: 'Classic box braids with premium synthetic hair.', price: 150, duration: 150, category: 'Braids' },
            { id: 'demo-svc-emma-3', name: 'Kids Braids', description: 'Gentle braiding for children under 12.', price: 90, duration: 90, category: 'Kids braids' },
        ],
        reviewCount: 24,
        rating: 4.9,
    },
    {
        id: 'demo-braider-fiona',
        name: 'Luxe Knotless Lab',
        subtitle: 'Fiona Grant',
        location: 'Los Angeles, CA',
        city: 'Los Angeles',
        category: 'Knotless',
        categories: ['Knotless', 'Box braids', 'Boho braids'],
        bio: 'Premium knotless and boho braid appointments with express finish options for busy clients.',
        services: [
            { id: 'demo-svc-fiona-1', name: 'Boho Knotless Braids', description: 'Soft boho finish with curly ends.', price: 220, duration: 210, category: 'Boho braids' },
            { id: 'demo-svc-fiona-2', name: 'Medium Knotless', description: 'Neat parts and lightweight tension.', price: 195, duration: 180, category: 'Knotless' },
            { id: 'demo-svc-fiona-3', name: 'Box Braid Refresh', description: 'Edge touch-up and scalp oil treatment.', price: 75, duration: 60, category: 'Box braids' },
        ],
        reviewCount: 18,
        rating: 4.8,
    },
    {
        id: 'demo-braider-nicole',
        name: 'Crown & Co Braiding',
        subtitle: 'Nicole Brooks',
        location: 'Chicago, IL',
        city: 'Chicago',
        category: 'Feed-in',
        categories: ['Feed-in', 'Cornrows', 'Natural hair'],
        bio: 'Precision feed-in braids, bridal styling and scalp-friendly prep services.',
        services: [
            { id: 'demo-svc-nicole-1', name: 'Feed-in Cornrows', description: 'Neat cornrows with gentle tension.', price: 120, duration: 120, category: 'Feed-in' },
            { id: 'demo-svc-nicole-2', name: 'Bridal Braid Package', description: 'Consultation, prep and styled finish.', price: 280, duration: 240, category: 'Cornrows' },
        ],
        reviewCount: 12,
        rating: 4.7,
    },
    {
        id: 'demo-braider-hannah',
        name: 'Braid District',
        subtitle: 'Hannah Reed',
        location: 'Atlanta, GA',
        city: 'Atlanta',
        category: 'Stitch braids',
        categories: ['Stitch braids', 'Braids', 'Loc retwist'],
        bio: 'Clean-part stitch braids and low-tension styling for adults and teens.',
        services: [
            { id: 'demo-svc-hannah-1', name: 'Stitch Braids (Long)', description: 'Crisp parts and long length finish.', price: 210, duration: 210, category: 'Stitch braids' },
            { id: 'demo-svc-hannah-2', name: 'Loc Retwist', description: 'Retwist with scalp oil treatment.', price: 95, duration: 90, category: 'Loc retwist' },
        ],
        reviewCount: 9,
        rating: 4.8,
    },
    {
        id: 'demo-braider-mia',
        name: 'Silk Section Braids',
        subtitle: 'Mia Thompson',
        location: 'Austin, TX',
        city: 'Austin',
        category: 'Twists',
        categories: ['Twists', 'Passion twists', 'Natural hair'],
        bio: 'Texture-first appointments focused on twists, hydration and gentle takedown services.',
        services: [
            { id: 'demo-svc-mia-1', name: 'Passion Twists', description: 'Lightweight twists with curl-friendly prep.', price: 175, duration: 165, category: 'Passion twists' },
            { id: 'demo-svc-mia-2', name: 'Senegalese Twists', description: 'Classic rope twists with premium hair.', price: 160, duration: 150, category: 'Twists' },
        ],
        reviewCount: 15,
        rating: 4.9,
    },
    {
        id: 'demo-braider-sophia',
        name: 'The Protective Loft',
        subtitle: 'Sophia Carter',
        location: 'Miami, FL',
        city: 'Miami',
        category: 'Locs',
        categories: ['Locs', 'Retwist', 'Braids'],
        bio: 'Retwists, starter locs and braid installs with a calm lounge-style experience.',
        services: [
            { id: 'demo-svc-sophia-1', name: 'Starter Locs', description: 'Consultation and starter loc install.', price: 200, duration: 180, category: 'Locs' },
            { id: 'demo-svc-sophia-2', name: 'Loc Retwist & Style', description: 'Retwist with barrel style finish.', price: 110, duration: 90, category: 'Retwist' },
        ],
        reviewCount: 11,
        rating: 4.7,
    },
]

function buildDemoVenue(def: DemoVenueDef, index: number): MarketplaceVenue {
    const image = getMarketplaceFallbackImage(index)
    const gallery = getMarketplaceFallbackGallery(index, 3)

    return {
        id: def.id,
        name: def.name,
        subtitle: def.subtitle,
        image,
        gallery,
        location: def.location,
        category: def.category,
        reviewsLabel: def.reviewCount > 0 ? `${def.reviewCount} reviews` : 'New',
        rating: def.rating.toFixed(1),
        ratingValue: def.rating,
        categories: def.categories,
        serviceCount: def.services.length,
        services: def.services.map((service) => ({
            id: service.id,
            braider_id: def.id,
            name: service.name,
            description: service.description,
            price: service.price,
            duration: service.duration,
            category: service.category,
            image_url: null,
        })),
        reviewCount: def.reviewCount,
        reviewSummary: [],
        isFavorited: false,
        addressText: `${def.city}, USA`,
        openLabel: 'Open until 6 PM',
    }
}

export function getDemoMarketplaceVenues(options?: {
    location?: string
    limit?: number
}) {
    const location = options?.location?.trim().toLowerCase() || ''
    const limit = options?.limit ?? 12

    let venues = DEMO_VENUES.map((def, index) => buildDemoVenue(def, index))

    if (location) {
        venues = venues.filter((venue) => {
            const searchable = `${venue.location} ${venue.addressText} ${venue.name}`.toLowerCase()
            return searchable.includes(location)
        })
    }

    const categories = Array.from(new Set(venues.flatMap((venue) => venue.categories))).slice(0, 12)

    return {
        venues: venues.slice(0, limit),
        categories,
    }
}

export function getDemoVenueDetailById(profileId: string): MarketplaceVenueDetail | null {
    const defIndex = DEMO_VENUES.findIndex((def) => def.id === profileId)
    if (defIndex === -1) return null

    const def = DEMO_VENUES[defIndex]
    const venue = buildDemoVenue(def, defIndex)
    const { venues: nearbyVenues } = getDemoMarketplaceVenues({ limit: 8 })

    return {
        venue,
        bio: def.bio,
        availability: [1, 2, 3, 4, 5, 6].map((day) => ({
            id: `demo-avail-${def.id}-${day}`,
            braider_id: def.id,
            day_of_week: day,
            start_time: '09:00:00',
            end_time: '18:00:00',
            is_available: true,
        })),
        reviews: [
            {
                id: `demo-review-${def.id}-1`,
                braider_id: def.id,
                rating: 5,
                comment: 'Amazing experience from booking to finish. Will definitely return.',
                created_at: new Date().toISOString(),
                client: { full_name: 'Maya Roberts', avatar_url: null },
            },
            {
                id: `demo-review-${def.id}-2`,
                braider_id: def.id,
                rating: 5,
                comment: 'Clean studio, on time, and the braids lasted for weeks.',
                created_at: new Date().toISOString(),
                client: { full_name: 'James Mitchell', avatar_url: null },
            },
        ],
        nearbyVenues: nearbyVenues.filter((nearby) => nearby.id !== profileId).slice(0, 4),
    }
}

export function isDemoVenueId(id: string) {
    return DEMO_VENUES.some((def) => def.id === id)
}
