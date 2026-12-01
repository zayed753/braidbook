'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

interface ProfileUpdateData {
    updated_at: string
    business_name?: FormDataEntryValue | null
    full_name?: FormDataEntryValue | null
    phone?: FormDataEntryValue | null
    bio?: FormDataEntryValue | null
    website?: FormDataEntryValue | null
    deposit_percentage?: number
}

export async function createAppointment(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Not authenticated' }
    }

    // Get braider profile
    const { data: braiderProfile } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', 'braider')
        .single()

    const appointmentData = {
        braider_id: braiderProfile?.profile_id || formData.get('braider_id'),
        client_id: formData.get('client_id') || null,
        service_id: formData.get('service_id'),
        client_name: formData.get('client_name') || null,
        client_email: formData.get('client_email') || null,
        client_phone: formData.get('client_phone') || null,
        start_time: formData.get('start_time'),
        end_time: formData.get('end_time'),
        total_price: parseFloat(formData.get('total_price') as string),
        deposit_amount: parseFloat(formData.get('deposit_amount') as string) || 0,
        status: formData.get('status') || 'pending',
        notes: formData.get('notes') || null,
    }

    const { data, error } = await supabase
        .from('appointments')
        .insert(appointmentData)
        .select()
        .single()

    if (error) {
        return { success: false, error: error.message }
    }

    revalidatePath('/dashboard/braider')
    return { success: true, data }
}

export async function createBlockedTime(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Not authenticated' }
    }

    const { data: braiderProfile } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', 'braider')
        .single()

    if (!braiderProfile) {
        return { success: false, error: 'Braider profile not found' }
    }

    const { data, error } = await supabase
        .from('blocked_times')
        .insert({
            braider_id: braiderProfile.profile_id,
            title: (formData.get('title') as string) || 'Blocked time',
            notes: (formData.get('notes') as string) || null,
            start_time: formData.get('start_time'),
            end_time: formData.get('end_time'),
            is_all_day: formData.get('is_all_day') === 'true',
        })
        .select()
        .single()

    if (error) {
        return { success: false, error: error.message }
    }

    revalidatePath('/dashboard/braider')
    return { success: true, data }
}

export async function recordPayment(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Not authenticated' }
    }

    const { data: braiderProfile } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', 'braider')
        .single()

    if (!braiderProfile) {
        return { success: false, error: 'Braider profile not found' }
    }

    const paymentData = {
        braider_id: braiderProfile.profile_id,
        appointment_id: formData.get('appointment_id') || null,
        client_id: formData.get('client_id') || null,
        amount: parseFloat(formData.get('amount') as string),
        payment_type: formData.get('payment_type'),
        payment_method: formData.get('payment_method'),
        status: 'completed',
        notes: formData.get('notes') || null
    }

    const { data, error } = await supabase
        .from('payments')
        .insert(paymentData)
        .select()
        .single()

    if (error) {
        return { success: false, error: error.message }
    }

    // If this is a deposit payment, update the appointment
    if (formData.get('payment_type') === 'deposit' && formData.get('appointment_id')) {
        await supabase
            .from('appointments')
            .update({ deposit_paid: true })
            .eq('id', formData.get('appointment_id'))
    }

    revalidatePath('/dashboard/braider')
    return { success: true, data }
}

// ============================================
// SETTINGS ACTIONS
// ============================================

export async function updateBraiderSettings(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Not authenticated' }
    }

    const updateData: ProfileUpdateData = {
        updated_at: new Date().toISOString()
    }

    // Only include fields that were provided
    if (formData.get('business_name')) updateData.business_name = formData.get('business_name')
    if (formData.get('full_name')) updateData.full_name = formData.get('full_name')
    if (formData.get('phone')) updateData.phone = formData.get('phone')
    if (formData.get('bio')) updateData.bio = formData.get('bio')
    if (formData.get('website')) updateData.website = formData.get('website')
    if (formData.get('deposit_percentage')) updateData.deposit_percentage = parseInt(formData.get('deposit_percentage') as string)

    const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('user_id', user.id)
        .eq('user_type', 'braider')

    if (error) {
        return { success: false, error: error.message }
    }

    revalidatePath('/dashboard/braider')
    return { success: true }
}
