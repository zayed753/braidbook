/**
 * Seeds BraidBook demo data into Supabase.
 *
 * Usage: npm run seed:demo
 * Requires .env.local with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

const DEMO_PASSWORD = 'BraidBookDemo2026!'

const DEMO_USERS = [
    {
        email: 'emma@braidbook.demo',
        password: DEMO_PASSWORD,
        user_type: 'braider',
        full_name: 'Emma Collins',
        business_name: 'Emma Crown Braids Studio',
        bio: 'Protective styling studio specialising in knotless braids, stitch braids and custom scalp care.',
        phone: '+1 718 555 0142',
        categories: ['Braids', 'Knotless', 'Kids braids'],
        service_locations: ['At my place', 'Client location'],
        address: {
            street: '124 Atlantic Ave',
            city: 'Brooklyn',
            division: 'NY',
            country: 'USA',
        },
        deposit_percentage: 25,
        services: [
            { name: 'Knotless Braids (Medium)', description: 'Includes hair, wash and blow dry.', price: 180, duration: 180, category: 'Knotless' },
            { name: 'Box Braids (Large)', description: 'Classic box braids with premium synthetic hair.', price: 150, duration: 150, category: 'Braids' },
            { name: 'Kids Braids', description: 'Gentle braiding for children under 12.', price: 90, duration: 90, category: 'Kids braids' },
        ],
    },
    {
        email: 'fiona@braidbook.demo',
        password: DEMO_PASSWORD,
        user_type: 'braider',
        full_name: 'Fiona Grant',
        business_name: 'Luxe Knotless Lab',
        bio: 'Premium knotless and boho braid appointments with express finish options for busy clients.',
        phone: '+1 310 555 0198',
        categories: ['Knotless', 'Box braids', 'Boho braids'],
        service_locations: ['At my place'],
        address: {
            street: '842 Sunset Blvd',
            city: 'Los Angeles',
            division: 'CA',
            country: 'USA',
        },
        deposit_percentage: 20,
        services: [
            { name: 'Boho Knotless Braids', description: 'Soft boho finish with curly ends.', price: 220, duration: 210, category: 'Boho braids' },
            { name: 'Medium Knotless', description: 'Neat parts and lightweight tension.', price: 195, duration: 180, category: 'Knotless' },
            { name: 'Box Braid Refresh', description: 'Edge touch-up and scalp oil treatment.', price: 75, duration: 60, category: 'Box braids' },
        ],
    },
    {
        email: 'nicole@braidbook.demo',
        password: DEMO_PASSWORD,
        user_type: 'braider',
        full_name: 'Nicole Brooks',
        business_name: 'Crown & Co Braiding',
        bio: 'Precision feed-in braids, bridal styling and scalp-friendly prep services in downtown Chicago.',
        phone: '+1 312 555 0163',
        categories: ['Feed-in', 'Cornrows', 'Natural hair'],
        service_locations: ['At my place'],
        address: {
            street: '215 W Lake St',
            city: 'Chicago',
            division: 'IL',
            country: 'USA',
        },
        deposit_percentage: 25,
        lightweight: true,
        services: [
            { name: 'Feed-in Cornrows', description: 'Neat cornrows with gentle tension.', price: 120, duration: 120, category: 'Feed-in' },
            { name: 'Bridal Braid Package', description: 'Consultation, prep and styled finish.', price: 280, duration: 240, category: 'Cornrows' },
            { name: 'Scalp Detox & Blowout', description: 'Cleanse, steam and blow dry.', price: 85, duration: 75, category: 'Natural hair' },
        ],
    },
    {
        email: 'hannah@braidbook.demo',
        password: DEMO_PASSWORD,
        user_type: 'braider',
        full_name: 'Hannah Reed',
        business_name: 'Braid District',
        bio: 'Clean-part stitch braids and low-tension styling for adults and teens.',
        phone: '+1 404 555 0129',
        categories: ['Stitch braids', 'Braids', 'Loc retwist'],
        service_locations: ['At my place', 'Client location'],
        address: {
            street: '88 Peachtree St NE',
            city: 'Atlanta',
            division: 'GA',
            country: 'USA',
        },
        deposit_percentage: 20,
        lightweight: true,
        services: [
            { name: 'Stitch Braids (Long)', description: 'Crisp parts and long length finish.', price: 210, duration: 210, category: 'Stitch braids' },
            { name: 'Loc Retwist', description: 'Retwist with scalp oil treatment.', price: 95, duration: 90, category: 'Loc retwist' },
            { name: 'Teen Braid Package', description: 'School-friendly styles for teens.', price: 110, duration: 120, category: 'Braids' },
        ],
    },
    {
        email: 'mia@braidbook.demo',
        password: DEMO_PASSWORD,
        user_type: 'braider',
        full_name: 'Mia Thompson',
        business_name: 'Silk Section Braids',
        bio: 'Texture-first appointments focused on twists, hydration and gentle takedown services.',
        phone: '+1 512 555 0175',
        categories: ['Twists', 'Passion twists', 'Natural hair'],
        service_locations: ['At my place'],
        address: {
            street: '501 Congress Ave',
            city: 'Austin',
            division: 'TX',
            country: 'USA',
        },
        deposit_percentage: 25,
        lightweight: true,
        services: [
            { name: 'Passion Twists', description: 'Lightweight twists with curl-friendly prep.', price: 175, duration: 165, category: 'Passion twists' },
            { name: 'Senegalese Twists', description: 'Classic rope twists with premium hair.', price: 160, duration: 150, category: 'Twists' },
            { name: 'Hydration Treatment', description: 'Deep condition and trim.', price: 70, duration: 60, category: 'Natural hair' },
        ],
    },
    {
        email: 'sophia@braidbook.demo',
        password: DEMO_PASSWORD,
        user_type: 'braider',
        full_name: 'Sophia Carter',
        business_name: 'The Protective Loft',
        bio: 'Retwists, starter locs and braid installs with a calm lounge-style experience.',
        phone: '+1 305 555 0136',
        categories: ['Locs', 'Retwist', 'Braids'],
        service_locations: ['At my place'],
        address: {
            street: '1450 Brickell Ave',
            city: 'Miami',
            division: 'FL',
            country: 'USA',
        },
        deposit_percentage: 20,
        lightweight: true,
        services: [
            { name: 'Starter Locs', description: 'Consultation and starter loc install.', price: 200, duration: 180, category: 'Locs' },
            { name: 'Loc Retwist & Style', description: 'Retwist with barrel style finish.', price: 110, duration: 90, category: 'Retwist' },
            { name: 'Quick Braid Touch-up', description: 'Edge refresh and scalp oil.', price: 65, duration: 45, category: 'Braids' },
        ],
    },
    {
        email: 'maya@braidbook.demo',
        password: DEMO_PASSWORD,
        user_type: 'customer',
        full_name: 'Maya Roberts',
        phone: '+1 206 555 0114',
    },
    {
        email: 'james@braidbook.demo',
        password: DEMO_PASSWORD,
        user_type: 'customer',
        full_name: 'James Mitchell',
        phone: '+1 503 555 0187',
    },
]

function loadEnv() {
    const envPath = resolve(process.cwd(), '.env.local')
    if (!existsSync(envPath)) {
        throw new Error('.env.local not found. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.')
    }

    const env = {}
    for (const line of readFileSync(envPath, 'utf8').split('\n')) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith('#')) continue
        const separator = trimmed.indexOf('=')
        if (separator === -1) continue
        const key = trimmed.slice(0, separator).trim()
        let value = trimmed.slice(separator + 1).trim()
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1)
        }
        env[key] = value
    }
    return env
}

function daysFromNow(days, hour = 9, minute = 0) {
    const date = new Date()
    date.setDate(date.getDate() + days)
    date.setHours(hour, minute, 0, 0)
    return date
}

function addMinutes(date, minutes) {
    return new Date(date.getTime() + minutes * 60_000)
}

async function withRetry(label, fn, attempts = 3) {
    let lastError

    for (let attempt = 1; attempt <= attempts; attempt += 1) {
        try {
            return await fn()
        } catch (error) {
            lastError = error
            const isNetworkError = error instanceof TypeError || error?.message === 'fetch failed'
            if (!isNetworkError || attempt === attempts) {
                throw error
            }

            const delayMs = attempt * 1500
            console.warn(`  ! ${label} failed (attempt ${attempt}/${attempts}), retrying in ${delayMs}ms...`)
            await new Promise((resolve) => setTimeout(resolve, delayMs))
        }
    }

    throw lastError
}

async function loadAuthUsers(supabase) {
    const users = []
    let page = 1

    while (true) {
        const { data, error } = await withRetry('listUsers', () =>
            supabase.auth.admin.listUsers({ page, perPage: 200 })
        )

        if (error) throw error

        users.push(...data.users)

        if (data.users.length < 200) {
            break
        }

        page += 1
    }

    return users
}

async function getOrCreateUser(supabase, email, password, authUsersByEmail) {
    const existing = authUsersByEmail.get(email)
    if (existing) return existing

    const { data, error } = await withRetry(`createUser(${email})`, () =>
        supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
        })
    )

    if (error) throw error
    authUsersByEmail.set(email, data.user)
    return data.user
}

async function upsertProfile(supabase, user, seed) {
    const { data: existing } = await supabase
        .from('profiles')
        .select('profile_id')
        .eq('user_id', user.id)
        .eq('user_type', seed.user_type)
        .maybeSingle()

    const profilePayload = {
        user_id: user.id,
        email: seed.email,
        full_name: seed.full_name,
        user_type: seed.user_type,
        phone: seed.phone ?? null,
        business_name: seed.business_name ?? null,
        bio: seed.bio ?? null,
        categories: seed.categories ?? null,
        service_locations: seed.service_locations ?? null,
        address: seed.address ?? null,
        onboarding_completed: seed.user_type === 'braider',
        deposit_percentage: seed.deposit_percentage ?? 25,
    }

    if (existing?.profile_id) {
        const { data, error } = await supabase
            .from('profiles')
            .update(profilePayload)
            .eq('profile_id', existing.profile_id)
            .select('profile_id')
            .single()

        if (error) throw error
        return data.profile_id
    }

    const { data, error } = await supabase
        .from('profiles')
        .insert(profilePayload)
        .select('profile_id')
        .single()

    if (error) throw error
    return data.profile_id
}

async function clearBraiderData(supabase, braiderProfileId) {
    const { data: appointments } = await supabase
        .from('appointments')
        .select('id')
        .eq('braider_id', braiderProfileId)

    const appointmentIds = (appointments ?? []).map((appointment) => appointment.id)

    if (appointmentIds.length > 0) {
        await supabase.from('payments').delete().in('appointment_id', appointmentIds)
        await supabase.from('notifications').delete().in('related_appointment_id', appointmentIds)
    }

    await supabase.from('payments').delete().eq('braider_id', braiderProfileId)
    await supabase.from('reviews').delete().eq('braider_id', braiderProfileId)
    await supabase.from('notifications').delete().eq('user_id', braiderProfileId)
    await supabase.from('favorites').delete().eq('braider_id', braiderProfileId)
    await supabase.from('appointments').delete().eq('braider_id', braiderProfileId)
    await supabase.from('availability').delete().eq('braider_id', braiderProfileId)
    await supabase.from('services').delete().eq('braider_id', braiderProfileId)
}

async function seedBraider(supabase, seed, authUsersByEmail) {
    const user = await getOrCreateUser(supabase, seed.email, seed.password, authUsersByEmail)
    const profileId = await upsertProfile(supabase, user, seed)

    await clearBraiderData(supabase, profileId)

    const { data: services, error: servicesError } = await supabase
        .from('services')
        .insert(seed.services.map((service) => ({
            braider_id: profileId,
            name: service.name,
            description: service.description,
            price: service.price,
            duration: service.duration,
            category: service.category,
            is_active: true,
        })))
        .select('id, name, price, duration')

    if (servicesError) throw servicesError

    const availability = [1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
        braider_id: profileId,
        day_of_week: dayOfWeek,
        start_time: '09:00:00',
        end_time: '18:00:00',
        is_available: true,
    }))

    const { error: availabilityError } = await supabase.from('availability').insert(availability)
    if (availabilityError) throw availabilityError

    return { profileId, userId: user.id, services: services ?? [] }
}

async function seedCustomer(supabase, seed, authUsersByEmail) {
    const user = await getOrCreateUser(supabase, seed.email, seed.password, authUsersByEmail)
    const profileId = await upsertProfile(supabase, user, seed)
    return { profileId, userId: user.id, full_name: seed.full_name }
}

async function seedAppointmentsAndReviews(supabase, braider, customers, options = {}) {
    const { lightweight = false, businessName = 'this studio', scheduleOffset = 0 } = options
    const [maya, james] = customers
    const primaryService = braider.services[0]
    const secondaryService = braider.services[1] ?? braider.services[0]
    const tertiaryService = braider.services[2] ?? secondaryService

    const fullAppointmentSeeds = [
        { client: maya, service: primaryService, start: daysFromNow(0, 10 + scheduleOffset, 0), status: 'confirmed', deposit_paid: true },
        { client: james, service: secondaryService, start: daysFromNow(0, 14 + scheduleOffset, 30), status: 'confirmed', deposit_paid: false },
        { client: maya, service: primaryService, start: daysFromNow(1 + scheduleOffset, 10, 0), status: 'confirmed', deposit_paid: true },
        { client: james, service: secondaryService, start: daysFromNow(2 + scheduleOffset, 14, 0), status: 'confirmed', deposit_paid: false },
        { client: maya, service: tertiaryService, start: daysFromNow(3 + scheduleOffset, 9, 30), status: 'pending', deposit_paid: false },
        { client: james, service: secondaryService, start: daysFromNow(5 + scheduleOffset, 11, 30), status: 'pending', deposit_paid: false },
        { client: maya, service: primaryService, start: daysFromNow(-3, 13, 0), status: 'completed', deposit_paid: true },
        { client: james, service: primaryService, start: daysFromNow(-7, 13, 0), status: 'completed', deposit_paid: true },
        { client: james, service: tertiaryService, start: daysFromNow(-21, 16, 0), status: 'completed', deposit_paid: true },
    ]

    const lightAppointmentSeeds = [
        { client: maya, service: primaryService, start: daysFromNow(1 + scheduleOffset, 12, 0), status: 'confirmed', deposit_paid: true },
        { client: james, service: secondaryService, start: daysFromNow(3 + scheduleOffset, 16, 0), status: 'pending', deposit_paid: false },
        { client: maya, service: primaryService, start: daysFromNow(-5, 11, 0), status: 'completed', deposit_paid: true },
    ]

    const appointmentSeeds = lightweight ? lightAppointmentSeeds : fullAppointmentSeeds

    const createdAppointments = []

    for (const item of appointmentSeeds) {
        const end = addMinutes(item.start, item.service.duration)
        const totalPrice = Number(item.service.price)
        const depositAmount = totalPrice * 0.25

        const { data: appointment, error } = await supabase
            .from('appointments')
            .insert({
                client_id: item.client.profileId,
                client_name: item.client.full_name,
                braider_id: braider.profileId,
                service_id: item.service.id,
                start_time: item.start.toISOString(),
                end_time: end.toISOString(),
                total_price: totalPrice,
                deposit_amount: depositAmount,
                deposit_paid: item.deposit_paid,
                status: item.status,
            })
            .select('id, status, total_price')
            .single()

        if (error) throw error
        createdAppointments.push(appointment)

        if (item.status === 'completed') {
            await supabase.from('payments').insert({
                appointment_id: appointment.id,
                braider_id: braider.profileId,
                client_id: item.client.profileId,
                amount: totalPrice,
                payment_type: 'full_payment',
                payment_method: 'card',
                status: 'completed',
            })
        }

        if (['confirmed', 'pending'].includes(item.status)) {
            await supabase.from('notifications').insert({
                user_id: braider.profileId,
                type: 'appointment',
                title: 'New booking',
                message: `${item.client.full_name} booked ${item.service.name} on ${item.start.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`,
                related_appointment_id: appointment.id,
                is_read: false,
            })
        }
    }

    const reviewSeeds = [
        {
            client_id: maya.profileId,
            rating: 5,
            comment: `${businessName} was clean, fast and matched the inspiration perfectly. Will book again!`,
            created_at: daysFromNow(-3).toISOString(),
        },
        {
            client_id: james.profileId,
            rating: 5,
            comment: `Great experience at ${businessName}. Booking to finish was smooth and professional.`,
            created_at: daysFromNow(-5).toISOString(),
        },
    ]

    for (const review of reviewSeeds) {
        const { error } = await supabase.from('reviews').insert({
            braider_id: braider.profileId,
            client_id: review.client_id,
            rating: review.rating,
            comment: review.comment,
            is_public: true,
            created_at: review.created_at,
        })

        if (error && !error.message.includes('duplicate')) {
            throw error
        }
    }

    if (!lightweight) {
        await supabase.from('favorites').upsert({
            client_id: maya.profileId,
            braider_id: braider.profileId,
        }, { onConflict: 'client_id,braider_id' })
    }

    return createdAppointments.length
}

async function main() {
    const env = loadEnv()
    const url = env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY

    if (!url || !serviceRoleKey) {
        throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
    }

    const supabase = createClient(url, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
    })

    console.log('Seeding BraidBook demo data...\n')

    const braiderSeeds = DEMO_USERS.filter((user) => user.user_type === 'braider')
    const customerSeeds = DEMO_USERS.filter((user) => user.user_type === 'customer')
    const authUsersByEmail = new Map(
        (await loadAuthUsers(supabase))
            .filter((user) => user.email)
            .map((user) => [user.email, user])
    )

    const customers = []
    for (const seed of customerSeeds) {
        const customer = await seedCustomer(supabase, seed, authUsersByEmail)
        customers.push(customer)
        console.log(`✓ Customer: ${seed.full_name} (${seed.email})`)
    }

    for (const seed of braiderSeeds) {
        const braider = await seedBraider(supabase, seed, authUsersByEmail)
        const appointmentCount = await seedAppointmentsAndReviews(supabase, braider, customers, {
            lightweight: Boolean(seed.lightweight),
            businessName: seed.business_name || seed.full_name,
            scheduleOffset: braiderSeeds.indexOf(seed) * 2,
        })
        console.log(`✓ Braider: ${seed.business_name} (${seed.email})`)
        console.log(`  - ${braider.services.length} services, 6 availability days, ${appointmentCount} appointments`)
    }

    console.log('\nDemo accounts (password for all):', DEMO_PASSWORD)
    console.log('\nBraiders:')
    for (const seed of braiderSeeds) {
        console.log(`  - ${seed.email} → ${seed.business_name}`)
    }
    console.log('\nCustomers:')
    for (const seed of customerSeeds) {
        console.log(`  - ${seed.email} → ${seed.full_name}`)
    }
    console.log('\nDone! Redeploy or refresh your Vercel site to see live marketplace listings.')
}

main().catch((error) => {
    console.error('\nSeed failed:', error.message || error)
    if (error?.cause) {
        console.error('Cause:', error.cause)
    }
    if (error?.message === 'fetch failed' || error instanceof TypeError) {
        console.error('\nThis is usually a network/DNS issue reaching Supabase.')
        console.error('Check NEXT_PUBLIC_SUPABASE_URL in .env.local matches your project (https://<ref>.supabase.co).')
    }
    process.exit(1)
})
