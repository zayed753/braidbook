-- =====================================================
-- BraidBook Demo Seed (SQL fallback)
-- Run in Supabase SQL Editor AFTER demo auth users exist.
-- Demo accounts are created by: npm run seed:demo
-- Password for all demo accounts: BraidBookDemo2026!
-- =====================================================

DO $$
DECLARE
    emma_user_id UUID;
    fiona_user_id UUID;
    maya_user_id UUID;
    james_user_id UUID;
    emma_profile_id UUID;
    fiona_profile_id UUID;
    maya_profile_id UUID;
    james_profile_id UUID;
    svc_knotless UUID;
    svc_box UUID;
    svc_kids UUID;
BEGIN
    SELECT id INTO emma_user_id FROM auth.users WHERE email = 'emma@braidbook.demo' ORDER BY created_at DESC LIMIT 1;
    SELECT id INTO fiona_user_id FROM auth.users WHERE email = 'fiona@braidbook.demo' ORDER BY created_at DESC LIMIT 1;
    SELECT id INTO maya_user_id FROM auth.users WHERE email = 'maya@braidbook.demo' ORDER BY created_at DESC LIMIT 1;
    SELECT id INTO james_user_id FROM auth.users WHERE email = 'james@braidbook.demo' ORDER BY created_at DESC LIMIT 1;

    IF emma_user_id IS NULL OR maya_user_id IS NULL THEN
        RAISE EXCEPTION 'Demo auth users missing. Run npm run seed:demo first, or create users in Supabase Auth.';
    END IF;

    INSERT INTO profiles (user_id, email, full_name, user_type, phone, business_name, bio, categories, service_locations, address, onboarding_completed, deposit_percentage)
    VALUES
        (emma_user_id, 'emma@braidbook.demo', 'Emma Collins', 'braider', '+1 718 555 0142', 'Emma Crown Braids Studio',
         'Protective styling studio specialising in knotless braids, stitch braids and custom scalp care.',
         ARRAY['Braids', 'Knotless', 'Kids braids'], ARRAY['At my place', 'Client location'],
         '{"street":"124 Atlantic Ave","city":"Brooklyn","division":"NY","country":"USA"}'::jsonb, TRUE, 25),
        (fiona_user_id, 'fiona@braidbook.demo', 'Fiona Grant', 'braider', '+1 310 555 0198', 'Luxe Knotless Lab',
         'Premium knotless and boho braid appointments with express finish options for busy clients.',
         ARRAY['Knotless', 'Box braids', 'Boho braids'], ARRAY['At my place'],
         '{"street":"842 Sunset Blvd","city":"Los Angeles","division":"CA","country":"USA"}'::jsonb, TRUE, 20),
        (maya_user_id, 'maya@braidbook.demo', 'Maya Roberts', 'customer', '+1 206 555 0114', NULL, NULL, NULL, NULL, NULL, TRUE, 25),
        (james_user_id, 'james@braidbook.demo', 'James Mitchell', 'customer', '+1 503 555 0187', NULL, NULL, NULL, NULL, NULL, TRUE, 25)
    ON CONFLICT (user_id, user_type) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name,
        phone = EXCLUDED.phone,
        business_name = EXCLUDED.business_name,
        bio = EXCLUDED.bio,
        categories = EXCLUDED.categories,
        service_locations = EXCLUDED.service_locations,
        address = EXCLUDED.address,
        onboarding_completed = EXCLUDED.onboarding_completed,
        deposit_percentage = EXCLUDED.deposit_percentage;

    SELECT profile_id INTO emma_profile_id FROM profiles WHERE user_id = emma_user_id AND user_type = 'braider';
    SELECT profile_id INTO fiona_profile_id FROM profiles WHERE user_id = fiona_user_id AND user_type = 'braider';
    SELECT profile_id INTO maya_profile_id FROM profiles WHERE user_id = maya_user_id AND user_type = 'customer';
    SELECT profile_id INTO james_profile_id FROM profiles WHERE user_id = james_user_id AND user_type = 'customer';

    DELETE FROM payments WHERE braider_id IN (emma_profile_id, fiona_profile_id);
    DELETE FROM notifications WHERE user_id IN (emma_profile_id, fiona_profile_id);
    DELETE FROM reviews WHERE braider_id IN (emma_profile_id, fiona_profile_id);
    DELETE FROM favorites WHERE braider_id IN (emma_profile_id, fiona_profile_id);
    DELETE FROM appointments WHERE braider_id IN (emma_profile_id, fiona_profile_id);
    DELETE FROM availability WHERE braider_id IN (emma_profile_id, fiona_profile_id);
    DELETE FROM services WHERE braider_id IN (emma_profile_id, fiona_profile_id);

    INSERT INTO services (braider_id, name, description, price, duration, category, is_active)
    VALUES
        (emma_profile_id, 'Knotless Braids (Medium)', 'Includes hair, wash and blow dry.', 180, 180, 'Knotless', TRUE),
        (emma_profile_id, 'Box Braids (Large)', 'Classic box braids with premium synthetic hair.', 150, 150, 'Braids', TRUE),
        (emma_profile_id, 'Kids Braids', 'Gentle braiding for children under 12.', 90, 90, 'Kids braids', TRUE);

    SELECT id INTO svc_knotless FROM services WHERE braider_id = emma_profile_id AND name = 'Knotless Braids (Medium)' LIMIT 1;
    SELECT id INTO svc_box FROM services WHERE braider_id = emma_profile_id AND name = 'Box Braids (Large)' LIMIT 1;
    SELECT id INTO svc_kids FROM services WHERE braider_id = emma_profile_id AND name = 'Kids Braids' LIMIT 1;

    INSERT INTO services (braider_id, name, description, price, duration, category, is_active)
    SELECT fiona_profile_id, name, description, price, duration, category, TRUE
    FROM (VALUES
        ('Boho Knotless Braids', 'Soft boho finish with curly ends.', 220, 210, 'Boho braids'),
        ('Medium Knotless', 'Neat parts and lightweight tension.', 195, 180, 'Knotless'),
        ('Box Braid Refresh', 'Edge touch-up and scalp oil treatment.', 75, 60, 'Box braids')
    ) AS s(name, description, price, duration, category);

    INSERT INTO availability (braider_id, day_of_week, start_time, end_time, is_available)
    SELECT braider_id, day_of_week, '09:00:00'::time, '18:00:00'::time, TRUE
    FROM (
        SELECT emma_profile_id AS braider_id, generate_series(1, 6) AS day_of_week
        UNION ALL
        SELECT fiona_profile_id, generate_series(1, 6)
    ) slots;

    INSERT INTO appointments (client_id, client_name, braider_id, service_id, status, start_time, end_time, total_price, deposit_amount, deposit_paid)
    VALUES
        (maya_profile_id, 'Maya Roberts', emma_profile_id, svc_knotless, 'confirmed', date_trunc('day', now()) + interval '11 hours', date_trunc('day', now()) + interval '14 hours', 180, 45, TRUE),
        (james_profile_id, 'James Mitchell', emma_profile_id, svc_box, 'confirmed', date_trunc('day', now()) + interval '15 hours 30 minutes', date_trunc('day', now()) + interval '18 hours', 150, 37.5, FALSE),
        (maya_profile_id, 'Maya Roberts', emma_profile_id, svc_knotless, 'confirmed', date_trunc('day', now()) + interval '1 day 10 hours', date_trunc('day', now()) + interval '1 day 13 hours', 180, 45, TRUE),
        (james_profile_id, 'James Mitchell', emma_profile_id, svc_box, 'confirmed', date_trunc('day', now()) + interval '2 days 14 hours', date_trunc('day', now()) + interval '2 days 16 hours 30 minutes', 150, 37.5, FALSE),
        (maya_profile_id, 'Maya Roberts', emma_profile_id, svc_kids, 'pending', date_trunc('day', now()) + interval '3 days 9 hours 30 minutes', date_trunc('day', now()) + interval '3 days 11 hours', 90, 22.5, FALSE),
        (james_profile_id, 'James Mitchell', emma_profile_id, svc_knotless, 'completed', date_trunc('day', now()) - interval '3 days' + interval '13 hours', date_trunc('day', now()) - interval '3 days' + interval '16 hours', 180, 45, TRUE),
        (maya_profile_id, 'Maya Roberts', emma_profile_id, svc_box, 'completed', date_trunc('day', now()) - interval '10 days' + interval '10 hours', date_trunc('day', now()) - interval '10 days' + interval '12 hours 30 minutes', 150, 37.5, TRUE);

    INSERT INTO payments (appointment_id, braider_id, client_id, amount, payment_type, payment_method, status)
    SELECT a.id, a.braider_id, a.client_id, a.total_price, 'full_payment', 'card', 'completed'
    FROM appointments a
    WHERE a.braider_id = emma_profile_id AND a.status = 'completed';

    INSERT INTO reviews (client_id, braider_id, rating, comment, is_public)
    VALUES
        (maya_profile_id, emma_profile_id, 5, 'Emma was clean, fast and matched the inspiration perfectly. Will book again!', TRUE),
        (james_profile_id, emma_profile_id, 5, 'Great experience from booking to finish. The knotless braids lasted six weeks.', TRUE),
        (maya_profile_id, emma_profile_id, 4, 'Lovely studio and very professional. Slight wait but worth it.', TRUE);

    INSERT INTO favorites (client_id, braider_id)
    VALUES (maya_profile_id, emma_profile_id)
    ON CONFLICT (client_id, braider_id) DO NOTHING;

    INSERT INTO notifications (user_id, type, title, message, related_appointment_id, is_read)
    SELECT emma_profile_id, 'appointment', 'New booking',
           format('%s booked %s', a.client_name, s.name),
           a.id, FALSE
    FROM appointments a
    JOIN services s ON s.id = a.service_id
    WHERE a.braider_id = emma_profile_id
      AND a.status IN ('confirmed', 'pending')
      AND a.start_time >= now();

    RAISE NOTICE 'Demo seed complete for Emma and Fiona profiles.';
END $$;
