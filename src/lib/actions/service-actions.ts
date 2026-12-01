'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addService(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    // Get the braider's profile_id
    const { data: profile } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', 'braider')
        .single()

    if (!profile) return { success: false, error: 'Braider profile not found' }

    const name = formData.get('name') as string
    const description = formData.get('description') as string
    const price = parseFloat(formData.get('price') as string)
    const duration = parseInt(formData.get('duration') as string)
    const category = formData.get('category') as string || null

    const { data, error } = await supabase
        .from('services')
        .insert([
            {
                braider_id: profile.profile_id,
                name,
                description,
                price,
                duration,
                category,
                is_active: true
            },
        ])
        .select()
        .single()

    if (error) return { success: false, error: error.message }

    revalidatePath('/dashboard/braider')
    return { success: true, data }
}

export async function deleteService(serviceId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    const { data: profile } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', 'braider')
        .single()

    if (!profile) return { success: false, error: 'Braider profile not found' }

    const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', serviceId)
        .eq('braider_id', profile.profile_id)

    if (error) return { success: false, error: error.message }

    revalidatePath('/dashboard/braider')
    return { success: true }
}
