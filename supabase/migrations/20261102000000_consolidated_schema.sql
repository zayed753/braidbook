-- =====================================================
-- BraidBook consolidated schema (fresh installs)
-- Run this in Supabase SQL Editor
-- This adds all tables needed for production launch
-- =====================================================

-- Drop existing tables if they exist (for clean slate)
DROP TABLE IF EXISTS blocked_times CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS favorites CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS availability CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- =====================================================
-- 1. PROFILES TABLE (Dual Profile Support)
-- =====================================================
CREATE TABLE profiles (
  profile_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  user_type TEXT CHECK (user_type IN ('braider', 'customer')) NOT NULL,
  phone TEXT,
  
  -- Braider-specific fields
  business_name TEXT,
  bio TEXT,
  website TEXT,
  categories TEXT[],
  service_locations TEXT[],
  address JSONB,
  current_software TEXT,
  referral_source TEXT,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  deposit_percentage INTEGER DEFAULT 25, -- Deposit % required for bookings
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Each user can have at most ONE profile per user_type
  UNIQUE(user_id, user_type)
);

-- RLS for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles viewable" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_user_type ON profiles(user_type);

-- =====================================================
-- 2. SERVICES TABLE
-- =====================================================
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  braider_id UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  duration INTEGER NOT NULL, -- in minutes
  category TEXT, -- e.g., 'Braids', 'Locs', 'Twists'
  is_active BOOLEAN DEFAULT TRUE,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Services viewable by everyone" ON services FOR SELECT USING (true);
CREATE POLICY "Braiders manage own services" ON services FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = services.braider_id AND user_id = auth.uid())
);

CREATE INDEX idx_services_braider ON services(braider_id);

-- =====================================================
-- 3. AVAILABILITY TABLE
-- =====================================================
CREATE TABLE availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  braider_id UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE availability ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Availability viewable by everyone" ON availability FOR SELECT USING (true);
CREATE POLICY "Braiders manage own availability" ON availability FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = availability.braider_id AND user_id = auth.uid())
);

-- =====================================================
-- 4. APPOINTMENTS TABLE
-- =====================================================
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES profiles(profile_id) ON DELETE SET NULL,
  braider_id UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  
  -- Client info (for non-registered clients)
  client_name TEXT,
  client_email TEXT,
  client_phone TEXT,
  
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  deposit_amount DECIMAL(10,2) DEFAULT 0,
  deposit_paid BOOLEAN DEFAULT FALSE,
  stripe_checkout_session_id TEXT,
  stripe_payment_intent_id TEXT,
  
  notes TEXT,
  cancellation_reason TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own appointments" ON appointments FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id IN (appointments.client_id, appointments.braider_id) AND user_id = auth.uid())
);
CREATE POLICY "Users create appointments" ON appointments FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = appointments.client_id AND user_id = auth.uid())
  OR EXISTS (SELECT 1 FROM profiles WHERE profile_id = appointments.braider_id AND user_id = auth.uid())
);
CREATE POLICY "Users update own appointments" ON appointments FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id IN (appointments.client_id, appointments.braider_id) AND user_id = auth.uid())
);

CREATE INDEX idx_appointments_braider ON appointments(braider_id);
CREATE INDEX idx_appointments_client ON appointments(client_id);
CREATE INDEX idx_appointments_date ON appointments(start_time);

-- =====================================================
-- 5. PAYMENTS TABLE
-- =====================================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID REFERENCES appointments(id) ON DELETE CASCADE,
  braider_id UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
  client_id UUID REFERENCES profiles(profile_id) ON DELETE SET NULL,
  
  amount DECIMAL(10,2) NOT NULL,
  payment_type TEXT CHECK (payment_type IN ('deposit', 'full_payment', 'tip', 'refund')) NOT NULL,
  payment_method TEXT CHECK (payment_method IN ('card', 'cash', 'transfer', 'other')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  
  stripe_payment_intent_id TEXT,
  transaction_reference TEXT,
  
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own payments" ON payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id IN (payments.client_id, payments.braider_id) AND user_id = auth.uid())
);
CREATE POLICY "Braiders manage payments" ON payments FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = payments.braider_id AND user_id = auth.uid())
);

CREATE INDEX idx_payments_braider ON payments(braider_id);
CREATE INDEX idx_payments_appointment ON payments(appointment_id);

-- =====================================================
-- 6. FAVORITES TABLE (Clients save braiders)
-- =====================================================
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
  braider_id UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(client_id, braider_id)
);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own favorites" ON favorites FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = favorites.client_id AND user_id = auth.uid())
);
CREATE POLICY "Users manage own favorites" ON favorites FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = favorites.client_id AND user_id = auth.uid())
);

-- =====================================================
-- 7. REVIEWS TABLE
-- =====================================================
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  client_id UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
  braider_id UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
  
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  
  is_public BOOLEAN DEFAULT TRUE,
  braider_response TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reviews viewable" ON reviews FOR SELECT USING (is_public = true);
CREATE POLICY "Clients create reviews" ON reviews FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = reviews.client_id AND user_id = auth.uid())
);
CREATE POLICY "Users update own reviews" ON reviews FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id IN (reviews.client_id, reviews.braider_id) AND user_id = auth.uid())
);

CREATE INDEX idx_reviews_braider ON reviews(braider_id);

-- =====================================================
-- 8. NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
  
  type TEXT NOT NULL CHECK (type IN ('appointment', 'reminder', 'payment', 'review', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  
  related_appointment_id UUID REFERENCES appointments(id) ON DELETE CASCADE,
  
  is_read BOOLEAN DEFAULT FALSE,
  is_email_sent BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own notifications" ON notifications FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = notifications.user_id AND user_id = auth.uid())
);
CREATE POLICY "System creates notifications" ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Users update own notifications" ON notifications FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = notifications.user_id AND user_id = auth.uid())
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id) WHERE is_read = false;

-- =====================================================
-- 9. BLOCKED TIMES
-- =====================================================
CREATE TABLE blocked_times (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  braider_id UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Blocked time',
  notes TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  is_all_day BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (end_time > start_time)
);

ALTER TABLE blocked_times ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own blocked times" ON blocked_times FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = blocked_times.braider_id AND user_id = auth.uid())
);

CREATE POLICY "Braiders manage blocked times" ON blocked_times FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = blocked_times.braider_id AND user_id = auth.uid())
);

CREATE INDEX idx_blocked_times_braider ON blocked_times(braider_id);
CREATE INDEX idx_blocked_times_start ON blocked_times(start_time);

-- =====================================================
-- 10. Enable Realtime
-- =====================================================
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE payments;
ALTER PUBLICATION supabase_realtime ADD TABLE blocked_times;

-- =====================================================
-- 11. Helper Functions
-- =====================================================

-- Function to get braider's total earnings for a period
CREATE OR REPLACE FUNCTION get_braider_earnings(braider_profile_id UUID, start_date DATE, end_date DATE)
RETURNS TABLE(total_earnings DECIMAL, total_appointments INTEGER, completed_appointments INTEGER) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(SUM(CASE WHEN a.status = 'completed' THEN a.total_price ELSE 0 END), 0) as total_earnings,
    COUNT(*)::INTEGER as total_appointments,
    COUNT(CASE WHEN a.status = 'completed' THEN 1 END)::INTEGER as completed_appointments
  FROM appointments a
  WHERE a.braider_id = braider_profile_id
    AND a.start_time >= start_date
    AND a.start_time < end_date + INTERVAL '1 day';
END;
$$ LANGUAGE plpgsql;

-- Function to check if a time slot is available
CREATE OR REPLACE FUNCTION is_slot_available(braider_profile_id UUID, check_start TIMESTAMPTZ, check_end TIMESTAMPTZ)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN NOT EXISTS (
    SELECT 1 FROM appointments
    WHERE braider_id = braider_profile_id
      AND status NOT IN ('cancelled')
      AND (
        (start_time <= check_start AND end_time > check_start) OR
        (start_time < check_end AND end_time >= check_end) OR
        (start_time >= check_start AND end_time <= check_end)
      )
  );
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- Schema Complete! Production Ready
-- =====================================================
