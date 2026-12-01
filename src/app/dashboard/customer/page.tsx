import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CustomerDashboardEntry from '@/components/demo/CustomerDashboardEntry'
import CustomerDashboardLayout, {
    type Appointment,
    type Braider,
} from '@/components/dashboard/customer/CustomerDashboardLayout'

export default async function CustomerDashboard() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return <CustomerDashboardEntry />
    }

    // Get the CUSTOMER profile specifically
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .eq('user_type', 'customer')
        .single()

    if (!profile) {
        redirect('/login?error=no_customer_profile')
    }

    // Get customer's upcoming appointments
    const { data: appointments } = await supabase
        .from('appointments')
        .select(`
            *,
            service:services(id, name, price, duration),
            braider:profiles!appointments_braider_id_fkey(profile_id, full_name, business_name, avatar_url, phone)
        `)
        .eq('client_id', profile.profile_id)
        .order('start_time', { ascending: true })

    const upcomingAppointments = appointments?.filter(
        apt => new Date(apt.start_time) > new Date() && apt.status !== 'cancelled'
    ) || []

    const pastAppointments = appointments?.filter(
        apt => new Date(apt.start_time) <= new Date() || apt.status === 'cancelled'
    ) || []

    // Get customer's favorite braiders
    const { data: favorites } = await supabase
        .from('favorites')
        .select(`
            braider:profiles!favorites_braider_id_fkey(profile_id, full_name, business_name, avatar_url, bio)
        `)
        .eq('client_id', profile.profile_id)

    // Get featured braiders for discovery
    const { data: featuredBraiders } = await supabase
        .from('profiles')
        .select('profile_id, full_name, business_name, avatar_url, bio, categories')
        .eq('user_type', 'braider')
        .eq('onboarding_completed', true)
        .limit(6)

    // Extract braider data from favorites, filtering out nulls
    const favoriteBraiders = favorites
        ?.map(f => f.braider)
        .flat()
        .filter((b): b is NonNullable<typeof b> => b !== null) || []

    return (
        <CustomerDashboardLayout
            profile={profile}
            upcomingAppointments={upcomingAppointments as Appointment[]}
            pastAppointments={pastAppointments as Appointment[]}
            favorites={favoriteBraiders as Braider[]}
            featuredBraiders={(featuredBraiders as Braider[]) ?? []}
        />
    )
}
