'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// ============================================
// FAVORITES ACTIONS
// ============================================

export async function addFavorite(braiderId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Please login to save favorites' }
    }

    const { data: customerProfile } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', 'customer')
        .single()

    if (!customerProfile) {
        return { success: false, error: 'Customer profile not found' }
    }

    const { error } = await supabase
        .from('favorites')
        .insert({
            client_id: customerProfile.profile_id,
            braider_id: braiderId
        })

    if (error) {
        // Might already exist, that's okay
        if (!error.message.includes('duplicate')) {
            return { success: false, error: error.message }
        }
    }

    revalidatePath('/dashboard/customer')
    return { success: true }
}

export async function removeFavorite(braiderId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Not authenticated' }
    }

    const { data: customerProfile } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', 'customer')
        .single()

    if (!customerProfile) {
        return { success: false, error: 'Customer profile not found' }
    }

    const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('client_id', customerProfile.profile_id)
        .eq('braider_id', braiderId)

    if (error) {
        return { success: false, error: error.message }
    }

    revalidatePath('/dashboard/customer')
    return { success: true }
}

export async function updateCustomerProfile(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Please log in to update your profile.' }
    }

    const fullName = (formData.get('full_name') as string | null)?.trim()
    if (!fullName) {
        return { success: false, error: 'Name is required.' }
    }

    const { data: customerProfile, error: profileLookupError } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', 'customer')
        .single()

    if (profileLookupError || !customerProfile) {
        return { success: false, error: 'Customer profile not found.' }
    }

    const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('profile_id', customerProfile.profile_id)

    if (error) {
        return { success: false, error: error.message }
    }

    revalidatePath('/dashboard/customer')
    return { success: true }
}


export async function submitReview(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Please login to leave a review' }
    }

    const { data: customerProfile } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', 'customer')
        .single()

    if (!customerProfile) {
        return { success: false, error: 'Customer profile not found' }
    }

    const { data, error } = await supabase
        .from('reviews')
        .insert({
            client_id: customerProfile.profile_id,
            braider_id: formData.get('braider_id'),
            appointment_id: formData.get('appointment_id') || null,
            rating: parseInt(formData.get('rating') as string),
            comment: formData.get('comment') || null,
            is_public: true
        })
        .select()
        .single()

    if (error) {
        return { success: false, error: error.message }
    }

    // Notify braider
    await supabase.from('notifications').insert({
        user_id: formData.get('braider_id') as string,
        type: 'review',
        title: 'New Review',
        message: `You received a ${formData.get('rating')}-star review!`,
    })

    revalidatePath('/dashboard/customer')
    return { success: true, data }
}
