'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateAvailability(braiderId: string, schedule: { day_of_week: number, start_time: string, end_time: string }[]) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || user.id !== braiderId) return { error: 'Unauthorized' }

    // Simple approach: delete all and insert new ones
    const { error: deleteError } = await supabase
        .from('availability')
        .delete()
        .eq('braider_id', braiderId)

    if (deleteError) return { error: deleteError.message }

    const { error: insertError } = await supabase
        .from('availability')
        .insert(schedule.map(s => ({ ...s, braider_id: braiderId })))

    if (insertError) return { error: insertError.message }

    revalidatePath('/dashboard/braider')
    return { success: true }
}
