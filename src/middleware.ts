import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

const MARKETING_PATHS = new Set(['/', '/search', '/pricing', '/privacy', '/terms', '/careers', '/blog', '/support'])

function isMarketingPath(pathname: string) {
    if (MARKETING_PATHS.has(pathname)) return true
    return /^\/book\/[^/]+$/.test(pathname)
}

export async function middleware(request: NextRequest) {
    if (isMarketingPath(request.nextUrl.pathname)) {
        return NextResponse.next({ request })
    }

    return await updateSession(request)
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * Feel free to modify this pattern to include more paths.
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
