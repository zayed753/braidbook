import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    if (!profile) {
        // No profile - send to login
        redirect('/login')
    }

    // Route based on user type
    if (profile.user_type === 'braider') {
        // Check if braider has completed onboarding
        if (!profile.onboarding_completed && !profile.business_name) {
            redirect('/onboarding/braider')
        }
        redirect('/dashboard/braider')
    } else {
        // Customer
        redirect('/dashboard/customer')
    }
}
