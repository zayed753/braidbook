import LandingPageClient from '@/components/marketplace/LandingPageClient'
import { getMarketplaceVenues, getMarketplaceViewer } from '@/lib/marketplace'

export default async function Home() {
  const [{ venues, categories }, viewer] = await Promise.all([
    getMarketplaceVenues({ limit: 12 }),
    getMarketplaceViewer(),
  ])

  return <LandingPageClient venues={venues} categories={categories} viewer={viewer} />
}
