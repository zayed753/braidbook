import VenueDetailClient from '@/components/marketplace/VenueDetailClient'
import { getMarketplaceVenues, getMarketplaceViewer, getVenueDetail } from '@/lib/marketplace'
import { notFound } from 'next/navigation'

export default async function VenuePage({ params }: { params: { id: string } }) {
    const { id } = await params
    const [detail, { categories }, viewer] = await Promise.all([
        getVenueDetail(id),
        getMarketplaceVenues({ limit: 12 }),
        getMarketplaceViewer(),
    ])

    if (!detail) notFound()

    return <VenueDetailClient detail={detail} categories={categories} viewer={viewer} />
}
