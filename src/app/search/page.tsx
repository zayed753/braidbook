import SearchResultsClient from '@/components/marketplace/SearchResultsClient'
import { getMarketplaceVenues, getMarketplaceViewer } from '@/lib/marketplace'

export default async function SearchPage({
    searchParams,
}: {
    searchParams: Promise<{ category?: string; location?: string; date?: string }>
}) {
    const params = await searchParams
    const [{ venues, categories }, viewer] = await Promise.all([
        getMarketplaceVenues({
            category: params.category,
            location: params.location,
            limit: 18,
        }),
        getMarketplaceViewer(),
    ])

    return (
        <SearchResultsClient
            venues={venues}
            categories={categories}
            initialCategory={params.category}
            initialLocation={params.location}
            initialDate={params.date}
            viewer={viewer}
        />
    )
}