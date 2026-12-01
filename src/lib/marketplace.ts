import { createClient } from '@/lib/supabase/server'
import { getDemoMarketplaceVenues, getDemoVenueDetailById } from '@/lib/demo/marketplace-fixtures'
import { getMarketplaceFallbackGallery, getMarketplaceFallbackImage } from '@/lib/marketplace-images'

function hasSupabaseConfig() {
    return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
}

type ProfileAddress = {
    street?: string
    city?: string
    division?: string
    district?: string
    country?: string
}

type BraiderProfile = {
    profile_id: string
    full_name: string | null
    business_name: string | null
    avatar_url: string | null
    bio: string | null
    categories: string[] | null
    service_locations: string[] | null
    address: ProfileAddress | null
    created_at?: string
}

type ServiceRow = {
    id: string
    braider_id: string
    name: string
    description: string | null
    price: number
    duration: number
    category: string | null
    image_url: string | null
}

type ReviewRow = {
    id: string
    braider_id: string
    rating: number
    comment: string | null
    created_at: string
    client: {
        full_name: string | null
        avatar_url: string | null
    } | {
        full_name: string | null
        avatar_url: string | null
    }[] | null
}

type AvailabilityRow = {
    id: string
    braider_id: string
    day_of_week: number
    start_time: string
    end_time: string
    is_available: boolean
}

export type MarketplaceVenue = {
    id: string
    name: string
    subtitle: string
    image: string
    gallery: string[]
    location: string
    category: string
    reviewsLabel: string
    rating: string
    ratingValue: number
    categories: string[]
    serviceCount: number
    services: ServiceRow[]
    reviewCount: number
    reviewSummary: ReviewRow[]
    isFavorited: boolean
    addressText: string
    openLabel: string
}

export type MarketplaceVenueDetail = {
    venue: MarketplaceVenue
    bio: string
    availability: AvailabilityRow[]
    reviews: ReviewRow[]
    nearbyVenues: MarketplaceVenue[]
}

export type MarketplaceViewer = {
    isLoggedIn: boolean
    email: string | null
    displayName: string | null
    initials: string
    avatarUrl: string | null
    userType: 'braider' | 'customer' | null
    dashboardHref: string | null
}

function getInitials(name: string | null | undefined, email: string | null | undefined) {
    const source = name?.trim() || email?.trim() || ''

    if (!source) return 'G'

    const parts = source.split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }

    return source.slice(0, 1).toUpperCase()
}

export function formatAddress(address: ProfileAddress | null | undefined) {
    if (!address) return 'Location coming soon'

    const parts = [address.street, address.city, address.district, address.division, address.country]
        .filter(Boolean)
        .map((part) => String(part).trim())

    return parts.length > 0 ? parts.join(', ') : 'Location coming soon'
}

function formatShortLocation(profile: BraiderProfile) {
    const address = profile.address ?? null
    const city = address?.city || address?.district || profile.service_locations?.[0]
    const region = address?.division || address?.country

    return [city, region].filter(Boolean).join(', ') || 'Location coming soon'
}

function formatReviewsLabel(reviewCount: number) {
    if (reviewCount <= 0) return 'New'
    return `${reviewCount} reviews`
}

function formatOpenLabel(availability: AvailabilityRow[]) {
    const today = new Date().getDay()
    const todaySlot = availability.find((slot) => slot.day_of_week === today)

    if (!todaySlot) return 'Hours available on request'

    const [, minutes] = todaySlot.end_time.split(':')
    const formattedHour = new Date(`1970-01-01T${todaySlot.end_time}`).toLocaleTimeString([], {
        hour: 'numeric',
        minute: minutes === '00' ? undefined : '2-digit',
    })

    return `Open until ${formattedHour}`
}

function buildVenue(profile: BraiderProfile, services: ServiceRow[], reviews: ReviewRow[], availability: AvailabilityRow[], favoriteIds: Set<string>, index: number): MarketplaceVenue {
    const reviewCount = reviews.length
    const avgRating = reviewCount > 0
        ? reviews.reduce((total, review) => total + review.rating, 0) / reviewCount
        : 4.7
    const categories = Array.from(new Set([
        ...(profile.categories ?? []),
        ...services.map((service) => service.category).filter(Boolean) as string[],
    ])).slice(0, 6)
    const gallery = services
        .map((service) => service.image_url)
        .filter((image): image is string => Boolean(image))
    const fallbackGallery = getMarketplaceFallbackGallery(`${profile.profile_id}-${index}`, 3)
    const image = gallery[0] || getMarketplaceFallbackImage(`${profile.profile_id}-${index}`)
    const uniqueGallery = Array.from(new Set([
        ...gallery,
        image,
        ...fallbackGallery,
    ])).slice(0, 6)

    return {
        id: profile.profile_id,
        name: profile.business_name || profile.full_name || 'BraidBook Studio',
        subtitle: profile.full_name || 'Professional braider',
        image,
        gallery: gallery.length > 0 ? uniqueGallery : uniqueGallery.slice(0, 3),
        location: formatShortLocation(profile),
        category: categories[0] || services[0]?.category || 'Beauty Salon',
        reviewsLabel: formatReviewsLabel(reviewCount),
        rating: avgRating.toFixed(1),
        ratingValue: avgRating,
        categories,
        serviceCount: services.length,
        services,
        reviewCount,
        reviewSummary: reviews.slice(0, 8),
        isFavorited: favoriteIds.has(profile.profile_id),
        addressText: formatAddress(profile.address),
        openLabel: formatOpenLabel(availability),
    }
}

async function getFavoriteIds() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return new Set<string>()

    const { data: customerProfile } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', 'customer')
        .maybeSingle()

    if (!customerProfile) return new Set<string>()

    const { data: favorites } = await supabase
        .from('favorites')
        .select('braider_id')
        .eq('client_id', customerProfile.profile_id)

    return new Set((favorites ?? []).map((favorite) => favorite.braider_id as string))
}

async function loadVenuesForProfiles(typedProfiles: BraiderProfile[], location: string, limit: number) {
    const supabase = await createClient()
    const profileIds = typedProfiles.map((profile) => profile.profile_id)

    const [{ data: services }, { data: reviews }, { data: availability }, favoriteIds] = await Promise.all([
        supabase
            .from('services')
            .select('id, braider_id, name, description, price, duration, category, image_url')
            .in('braider_id', profileIds)
            .eq('is_active', true),
        supabase
            .from('reviews')
            .select('id, braider_id, rating, comment, created_at, client:profiles!reviews_client_id_fkey(full_name, avatar_url)')
            .in('braider_id', profileIds)
            .eq('is_public', true),
        supabase
            .from('availability')
            .select('id, braider_id, day_of_week, start_time, end_time, is_available')
            .in('braider_id', profileIds)
            .eq('is_available', true),
        getFavoriteIds(),
    ])

    const serviceMap = new Map<string, ServiceRow[]>()
    const reviewMap = new Map<string, ReviewRow[]>()
    const availabilityMap = new Map<string, AvailabilityRow[]>()

    for (const service of (services ?? []) as ServiceRow[]) {
        const bucket = serviceMap.get(service.braider_id) ?? []
        bucket.push(service)
        serviceMap.set(service.braider_id, bucket)
    }

    for (const review of (reviews ?? []) as ReviewRow[]) {
        const bucket = reviewMap.get(review.braider_id) ?? []
        bucket.push(review)
        reviewMap.set(review.braider_id, bucket)
    }

    for (const slot of (availability ?? []) as AvailabilityRow[]) {
        const bucket = availabilityMap.get(slot.braider_id) ?? []
        bucket.push(slot)
        availabilityMap.set(slot.braider_id, bucket)
    }

    let venues = typedProfiles.map((profile, index) => buildVenue(
        profile,
        serviceMap.get(profile.profile_id) ?? [],
        reviewMap.get(profile.profile_id) ?? [],
        availabilityMap.get(profile.profile_id) ?? [],
        favoriteIds,
        index,
    ))

    if (location) {
        venues = venues.filter((venue) => {
            const searchableText = `${venue.location} ${venue.addressText} ${venue.name}`.toLowerCase()
            return searchableText.includes(location)
        })
    }

    venues.sort((left, right) => {
        if (right.reviewCount !== left.reviewCount) {
            return right.reviewCount - left.reviewCount
        }

        return right.ratingValue - left.ratingValue
    })

    const categories = Array.from(new Set(venues.flatMap((venue) => venue.categories))).slice(0, 12)

    return {
        venues: venues.slice(0, limit),
        categories,
    }
}

export async function getMarketplaceVenues(options?: {
    query?: string
    category?: string
    location?: string
    limit?: number
}) {
    const location = options?.location?.trim().toLowerCase() || ''
    const limit = options?.limit ?? 12

    if (!hasSupabaseConfig()) {
        return getDemoMarketplaceVenues({ location, limit })
    }

    const supabase = await createClient()
    const query = options?.query?.trim() || ''
    const category = options?.category?.trim() || ''

    let profileQuery = supabase
        .from('profiles')
        .select('profile_id, full_name, business_name, avatar_url, bio, categories, service_locations, address, created_at')
        .eq('user_type', 'braider')
        .eq('onboarding_completed', true)

    if (query) {
        profileQuery = profileQuery.or(`business_name.ilike.%${query}%,full_name.ilike.%${query}%,bio.ilike.%${query}%`)
    }

    if (category && category !== 'All treatments') {
        profileQuery = profileQuery.contains('categories', [category])
    }

    const { data: profiles, error } = await profileQuery.limit(Math.max(limit * 3, 24))

    if (error || !profiles?.length) {
        return getDemoMarketplaceVenues({ location, limit })
    }

    const result = await loadVenuesForProfiles(profiles as BraiderProfile[], location, limit)

    if (result.venues.length === 0) {
        return getDemoMarketplaceVenues({ location, limit })
    }

    return result
}

export async function getVenueDetail(profileId: string): Promise<MarketplaceVenueDetail | null> {
    if (!hasSupabaseConfig()) {
        return getDemoVenueDetailById(profileId)
    }

    const supabase = await createClient()

    const { data: profile } = await supabase
        .from('profiles')
        .select('profile_id, full_name, business_name, avatar_url, bio, categories, service_locations, address, created_at')
        .eq('profile_id', profileId)
        .eq('user_type', 'braider')
        .maybeSingle()

    if (!profile) {
        return getDemoVenueDetailById(profileId)
    }

    const typedProfile = profile as BraiderProfile

    const [{ data: services }, { data: reviews }, { data: availability }, favoriteIds] = await Promise.all([
        supabase
            .from('services')
            .select('id, braider_id, name, description, price, duration, category, image_url')
            .eq('braider_id', profileId)
            .eq('is_active', true)
            .order('price', { ascending: true }),
        supabase
            .from('reviews')
            .select('id, braider_id, rating, comment, created_at, client:profiles!reviews_client_id_fkey(full_name, avatar_url)')
            .eq('braider_id', profileId)
            .eq('is_public', true)
            .order('created_at', { ascending: false }),
        supabase
            .from('availability')
            .select('id, braider_id, day_of_week, start_time, end_time, is_available')
            .eq('braider_id', profileId)
            .eq('is_available', true),
        getFavoriteIds(),
    ])

    const venue = buildVenue(
        typedProfile,
        (services ?? []) as ServiceRow[],
        (reviews ?? []) as ReviewRow[],
        (availability ?? []) as AvailabilityRow[],
        favoriteIds,
        0,
    )

    const locationSeed = typedProfile.address?.city || typedProfile.address?.district || typedProfile.service_locations?.[0] || ''
    const { venues: nearbyVenues } = await getMarketplaceVenues({
        location: locationSeed,
        limit: 8,
    })

    return {
        venue,
        bio: typedProfile.bio || 'Professional braiding and beauty services tailored to your schedule and style.',
        availability: (availability ?? []) as AvailabilityRow[],
        reviews: (reviews ?? []) as ReviewRow[],
        nearbyVenues: nearbyVenues.filter((nearbyVenue) => nearbyVenue.id !== profileId).slice(0, 4),
    }
}

export async function getMarketplaceViewer(): Promise<MarketplaceViewer> {
    if (!hasSupabaseConfig()) {
        return {
            isLoggedIn: false,
            email: null,
            displayName: null,
            initials: 'G',
            avatarUrl: null,
            userType: null,
            dashboardHref: null,
        }
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return {
            isLoggedIn: false,
            email: null,
            displayName: null,
            initials: 'G',
            avatarUrl: null,
            userType: null,
            dashboardHref: null,
        }
    }

    const { data: profiles } = await supabase
        .from('profiles')
        .select('profile_id, user_type, full_name, business_name, avatar_url')
        .eq('user_id', user.id)

    const typedProfiles = (profiles ?? []) as Array<{
        profile_id: string
        user_type: 'braider' | 'customer'
        full_name: string | null
        business_name: string | null
        avatar_url: string | null
    }>

    const preferredProfile = typedProfiles.find((profile) => profile.user_type === 'customer')
        ?? typedProfiles.find((profile) => profile.user_type === 'braider')
        ?? null

    const hasAppProfile = Boolean(preferredProfile)
    const displayName = preferredProfile?.business_name || preferredProfile?.full_name || user.email || null
    const userType = preferredProfile?.user_type ?? null

    return {
        isLoggedIn: hasAppProfile,
        email: user.email ?? null,
        displayName,
        initials: getInitials(displayName, user.email ?? null),
        avatarUrl: hasAppProfile ? preferredProfile?.avatar_url || null : null,
        userType,
        dashboardHref: userType ? `/dashboard/${userType}` : null,
    }
}
