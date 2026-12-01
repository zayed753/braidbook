-- =====================================================
-- BraidBook Complete Schema with Dual Profile Support
-- Run this in Supabase SQL Editor
-- WARNING: This will DELETE all existing data!
-- =====================================================

-- Step 1: Drop all existing tables (order matters due to foreign keys)
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS availability CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Step 2: Create profiles table with dual profile support
-- Same user (Gmail) can have both a customer AND braider profile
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
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Each user can have at most ONE profile per user_type
  UNIQUE(user_id, user_type)
);

-- Enable RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone." ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile." ON profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile." ON profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- Create index for faster lookups
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_user_type ON profiles(user_type);

-- Step 3: Create services table
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  braider_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  duration INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on services
ALTER TABLE services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Services are viewable by everyone." ON services
  FOR SELECT USING (true);

CREATE POLICY "Braiders can manage their own services." ON services
  FOR ALL USING (auth.uid() = braider_id);

-- Step 4: Create availability table
CREATE TABLE availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  braider_id UUID NOT NULL,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on availability
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Availability is viewable by everyone." ON availability
  FOR SELECT USING (true);

CREATE POLICY "Braiders can manage their own availability." ON availability
  FOR ALL USING (auth.uid() = braider_id);

-- Step 5: Create appointments table
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID,
  braider_id UUID NOT NULL,
  service_id UUID REFERENCES services(id) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  deposit_amount DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on appointments
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own appointments." ON appointments
  FOR SELECT USING (auth.uid() = client_id OR auth.uid() = braider_id);

CREATE POLICY "Clients can create appointments." ON appointments
  FOR INSERT WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Involved parties can update appointments." ON appointments
  FOR UPDATE USING (auth.uid() = client_id OR auth.uid() = braider_id);

-- Step 6: Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE availability;

-- =====================================================
-- Schema complete! 
-- Now users can have separate customer & braider profiles
-- =====================================================
