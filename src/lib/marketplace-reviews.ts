type ReviewClient = {
    full_name: string | null
    avatar_url: string | null
}

type ReviewWithClient = {
    client: ReviewClient | ReviewClient[] | null
}

function getReviewClient(review: ReviewWithClient) {
    if (!review.client) return null
    return Array.isArray(review.client) ? review.client[0] ?? null : review.client
}

export function getReviewAuthorName(review: ReviewWithClient) {
    return getReviewClient(review)?.full_name || 'Guest client'
}

export function getReviewAuthorAvatar(review: ReviewWithClient) {
    return getReviewClient(review)?.avatar_url || null
}
