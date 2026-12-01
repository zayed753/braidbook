import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSiteUrl } from '@/lib/site-url'

export const dynamic = 'force-dynamic'

type CookieToSet = { name: string; value: string; options: CookieOptions }

async function resolveRedirectPath(
    supabase: ReturnType<typeof createServerClient>,
    userId: string,
    userType: string,
    email: string | undefined,
    fullName: string | undefined,
    avatarUrl: string | undefined,
) {
    const { data: existingProfile, error: profileLookupError } = await supabase
        .from('profiles')
        .select('profile_id, onboarding_completed')
        .eq('user_id', userId)
        .eq('user_type', userType)
        .maybeSingle()

    if (profileLookupError) {
        console.error('Profile lookup failed:', profileLookupError.message)
        return '/login?error=auth_failed'
    }

    if (!existingProfile) {
        const { error: insertError } = await supabase.from('profiles').insert({
            user_id: userId,
            email,
            full_name: fullName || email?.split('@')[0] || 'User',
            user_type: userType,
            avatar_url: avatarUrl,
            onboarding_completed: userType === 'customer',
        })

        if (insertError) {
            console.error('Profile insert failed:', insertError.message)
            return '/login?error=auth_failed'
        }

        return userType === 'braider' ? '/onboarding/braider' : '/dashboard/customer'
    }

    if (userType === 'braider') {
        return existingProfile.onboarding_completed ? '/dashboard/braider' : '/onboarding/braider'
    }

    return '/dashboard/customer'
}

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const userType = searchParams.get('type') || 'customer'
    const siteUrl = getSiteUrl()

    if (!code) {
        return NextResponse.redirect(`${siteUrl}/login?error=auth_failed`)
    }

    const cookiesToSet: CookieToSet[] = []

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookies) {
                    cookies.forEach((cookie) => cookiesToSet.push(cookie))
                },
            },
        },
    )

    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    // Work around deferred SIGNED_IN cookie writes in @supabase/supabase-js 2.91+
    await new Promise((resolve) => setTimeout(resolve, 0))

    if (error || !data.user) {
        console.error('OAuth code exchange failed:', error?.message)
        return NextResponse.redirect(`${siteUrl}/login?error=auth_failed`)
    }

    const redirectPath = await resolveRedirectPath(
        supabase,
        data.user.id,
        userType,
        data.user.email,
        data.user.user_metadata?.full_name as string | undefined,
        data.user.user_metadata?.avatar_url as string | undefined,
    )

    const response = NextResponse.redirect(`${siteUrl}${redirectPath}`)
    cookiesToSet.forEach(({ name, value, options }) => {
        response.cookies.set(name, value, options)
    })

    return response
}
