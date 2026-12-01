import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function OnboardingPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Get the BRAIDER profile specifically
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .eq('user_type', 'braider')
        .single()

    if (!profile) {
        redirect('/signup/braider')
    }

    if (profile.onboarding_completed) {
        redirect('/dashboard/braider')
    }

    redirect('/onboarding/braider')
}
