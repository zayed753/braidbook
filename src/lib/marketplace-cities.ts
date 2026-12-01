/** US demo studio cities aligned with `scripts/seed-demo.mjs`. */
export const DEMO_MARKETPLACE_CITIES = [
    { city: 'Brooklyn', region: 'NY', query: 'Brooklyn' },
    { city: 'Los Angeles', region: 'CA', query: 'Los Angeles' },
    { city: 'Chicago', region: 'IL', query: 'Chicago' },
    { city: 'Atlanta', region: 'GA', query: 'Atlanta' },
    { city: 'Austin', region: 'TX', query: 'Austin' },
    { city: 'Miami', region: 'FL', query: 'Miami' },
] as const

export function buildCitySearchHref(city: string, category = 'Braids') {
    const params = new URLSearchParams({ location: city, category })
    return `/search?${params.toString()}`
}
