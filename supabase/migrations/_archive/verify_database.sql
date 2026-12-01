-- BraidBook SaaS - Database Verification Script
-- Run this in Supabase SQL Editor AFTER applying migrations.
-- Safe to run all at once; each section is independent.

-- ============================================
-- 1. VERIFY ALL TABLES EXIST
-- ============================================
SELECT
    t.table_name,
    (
        SELECT COUNT(*)
        FROM information_schema.columns c
        WHERE c.table_schema = 'public'
          AND c.table_name = t.table_name
    ) AS column_count
FROM information_schema.tables t
WHERE t.table_schema = 'public'
  AND t.table_name IN (
    'profiles',
    'services',
    'availability',
    'appointments',
    'payments',
    'favorites',
    'reviews',
    'notifications',
    'blocked_times'
)
ORDER BY t.table_name;

-- Expected: 9 tables

-- ============================================
-- 2. VERIFY RLS IS ENABLED
-- ============================================
SELECT
    tablename,
    rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'profiles',
    'services',
    'availability',
    'appointments',
    'payments',
    'favorites',
    'reviews',
    'notifications',
    'blocked_times'
)
ORDER BY tablename;

-- Expected: rls_enabled = true for all rows

-- ============================================
-- 3. VERIFY RLS POLICIES EXIST
-- ============================================
SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Expected: multiple policies per table

-- ============================================
-- 4. VERIFY INDEXES
-- ============================================
SELECT
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN (
    'profiles',
    'services',
    'availability',
    'appointments',
    'payments',
    'favorites',
    'reviews',
    'notifications',
    'blocked_times'
)
ORDER BY tablename, indexname;

-- ============================================
-- 5. VERIFY FUNCTIONS
-- ============================================
SELECT
    routine_name,
    routine_type,
    data_type AS return_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'get_braider_earnings',
    'is_slot_available'
)
ORDER BY routine_name;

-- Expected: 2 functions

-- ============================================
-- 6. VERIFY REALTIME PUBLICATION
-- ============================================
SELECT
    schemaname,
    tablename
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime'
ORDER BY tablename;

-- Expected: appointments, notifications, payments (and blocked_times if that migration ran)

-- ============================================
-- 7. CHECK TABLE STRUCTURES
-- ============================================

-- Profiles table
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'profiles'
ORDER BY ordinal_position;

-- Services table
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'services'
ORDER BY ordinal_position;

-- Appointments table
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'appointments'
ORDER BY ordinal_position;

-- ============================================
-- 8. VERIFY FOREIGN KEY CONSTRAINTS
-- ============================================
SELECT
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.delete_rule,
    rc.update_rule
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
JOIN information_schema.referential_constraints AS rc
    ON rc.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;

-- ============================================
-- 9. VERIFY UNIQUE CONSTRAINTS
-- ============================================
SELECT
    tc.table_name,
    kcu.column_name,
    tc.constraint_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
WHERE tc.constraint_type = 'UNIQUE'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;

-- ============================================
-- 10. TEST HELPER FUNCTIONS (optional)
-- ============================================

-- Replace the UUID below with a real braider profile_id after seeding:
-- SELECT is_slot_available('00000000-0000-0000-0000-000000000000', now(), now() + interval '1 hour');
-- SELECT * FROM get_braider_earnings('00000000-0000-0000-0000-000000000000', CURRENT_DATE - 30, CURRENT_DATE);

-- ============================================
-- 11. RECORD COUNTS
-- ============================================
SELECT 'profiles' AS table_name, COUNT(*) AS record_count FROM profiles
UNION ALL
SELECT 'services', COUNT(*) FROM services
UNION ALL
SELECT 'availability', COUNT(*) FROM availability
UNION ALL
SELECT 'appointments', COUNT(*) FROM appointments
UNION ALL
SELECT 'payments', COUNT(*) FROM payments
UNION ALL
SELECT 'favorites', COUNT(*) FROM favorites
UNION ALL
SELECT 'reviews', COUNT(*) FROM reviews
UNION ALL
SELECT 'notifications', COUNT(*) FROM notifications
UNION ALL
SELECT 'blocked_times', COUNT(*) FROM blocked_times
ORDER BY table_name;

-- ============================================
-- VERIFICATION COMPLETE
-- ============================================
-- If all queries above return results (no errors), your database is set up correctly.
--
-- Next steps:
-- 1. Run: npm run seed:demo  (preferred) OR seed_demo_data.sql (SQL fallback)
-- 2. Enable Realtime in Supabase Dashboard if any expected tables are missing from section 6
-- 3. Test login with demo accounts (password: BraidBookDemo2026!)
