const marketplaceFallbackImages = [
    'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1559599101-f09722fb4948?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1620331311520-246422fd82f9?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1519415943484-9fa1873496d4?auto=format&fit=crop&w=1200&q=80',
]

function hashSeed(seed: string) {
    let hash = 0

    for (let index = 0; index < seed.length; index += 1) {
        hash = (hash * 31 + seed.charCodeAt(index)) >>> 0
    }

    return hash
}

function normalizeIndex(seed: number | string) {
    const rawIndex = typeof seed === 'number' ? seed : hashSeed(seed)
    return Math.abs(rawIndex) % marketplaceFallbackImages.length
}

export function getMarketplaceFallbackImage(seed: number | string) {
    return marketplaceFallbackImages[normalizeIndex(seed)]
}

export function getMarketplaceFallbackGallery(seed: number | string, count = 3) {
    const startIndex = normalizeIndex(seed)

    return Array.from({ length: count }, (_, offset) => (
        marketplaceFallbackImages[(startIndex + offset) % marketplaceFallbackImages.length]
    ))
}

export function ensureUniqueVenueImages<T extends { id: string; image: string }>(venues: T[]): T[] {
    const used = new Set<string>()

    return venues.map((venue, position) => {
        let image = venue.image || getMarketplaceFallbackImage(venue.id)

        if (used.has(image)) {
            const candidates = getMarketplaceFallbackGallery(`${venue.id}-row-${position}`, marketplaceFallbackImages.length)
            const replacement = candidates.find((url) => !used.has(url))
                ?? marketplaceFallbackImages.find((url) => !used.has(url))

            if (replacement) {
                image = replacement
            }
        }

        used.add(image)

        if (image === venue.image) {
            return venue
        }

        return { ...venue, image }
    })
}
