'use server'

import { createClient } from '@/lib/supabase/server'
import { DEMO_BRAIDER_EMAIL, DEMO_CUSTOMER_EMAIL, DEMO_PASSWORD } from '@/lib/demo/credentials'
import { getSiteUrl } from '@/lib/site-url'
import { redirect } from 'next/navigation'

interface AuthResult {
    error?: string
    success?: string
    redirectTo?: string
}

export async function login(formData: FormData): Promise<AuthResult | void> {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const userType = (formData.get('userType') as string) || 'customer'

    const { data: authData, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        return { error: error.message }
    }

    // Check if user has a profile for this user type
    if (authData.user) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', authData.user.id)
            .eq('user_type', userType)
            .single()

        if (!profile) {
            return { error: `No ${userType} account found. Please sign up first.` }
        }
    }

    // Redirect based on user type
    if (userType === 'braider') {
        redirect('/dashboard/braider')
    }

    redirect('/dashboard/customer')
}

export async function signup(formData: FormData): Promise<AuthResult | void> {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const fullName = (formData.get('fullName') as string | null)?.trim() || ''
    const firstName = (formData.get('firstName') as string | null)?.trim()
        || fullName.split(/\s+/)[0]
        || ''
    const lastName = (formData.get('lastName') as string | null)?.trim()
        || fullName.split(/\s+/).slice(1).join(' ')
        || ''
    const phone = formData.get('phone') as string
    const userType = (formData.get('userType') as string) || 'customer'

    // First check if user already exists by trying to sign in
    const { data: existingUser } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (existingUser.user) {
        // User exists - check if they already have a profile of this type
        const { data: existingProfile } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', existingUser.user.id)
            .eq('user_type', userType)
            .single()

        if (existingProfile) {
            return { error: `You already have a ${userType} account. Please log in instead.` }
        }

        // Create new profile for this user type
        await supabase.from('profiles').insert({
            user_id: existingUser.user.id,
            email: email,
            full_name: `${firstName} ${lastName}`,
            phone: phone,
            user_type: userType,
            onboarding_completed: userType === 'customer',
        })

        if (userType === 'braider') {
            redirect('/onboarding/braider')
        }

        redirect('/dashboard/customer')
    }

    // New user - create auth account
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: `${firstName} ${lastName}`,
                phone: phone,
            },
        },
    })

    if (error) {
        return { error: error.message }
    }

    if (data.user) {
        // Create profile for this user type
        await supabase.from('profiles').insert({
            user_id: data.user.id,
            email: email,
            full_name: `${firstName} ${lastName}`,
            phone: phone,
            user_type: userType,
            onboarding_completed: userType === 'customer',
        })
    }

    if (userType === 'braider') {
        redirect('/onboarding/braider')
    }

    redirect('/dashboard/customer')
}

export async function signInWithGoogle(userType: string = 'customer'): Promise<AuthResult | void> {
    const supabase = await createClient()
    const siteUrl = getSiteUrl()

    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: `${siteUrl}/auth/callback?type=${userType}`,
            queryParams: {
                access_type: 'offline',
                prompt: 'consent',
            },
        },
    })

    if (error) {
        return { error: error.message }
    }

    if (data.url) {
        redirect(data.url)
    }
}

export async function loginDemo(userType: 'customer' | 'braider'): Promise<AuthResult | void> {
    const supabase = await createClient()
    const email = userType === 'braider' ? DEMO_BRAIDER_EMAIL : DEMO_CUSTOMER_EMAIL

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password: DEMO_PASSWORD,
    })

    if (error) {
        return {
            error: `${error.message} Run npm run seed:demo after applying the Supabase schema.`,
        }
    }

    if (userType === 'braider') {
        return { success: 'Signed in', redirectTo: '/dashboard/braider' }
    }

    return { success: 'Signed in', redirectTo: '/dashboard/customer' }
}

export async function signOut(): Promise<void> {
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/search')
}
