-- Migration: Allow multiple profiles per user (one per user_type)
-- This allows the same Gmail to have separate customer AND braider profiles

-- First, drop the existing primary key constraint
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_pkey;

-- Add a new auto-generated UUID as primary key
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS profile_id UUID DEFAULT gen_random_uuid();

-- Make profile_id the primary key
ALTER TABLE profiles ADD PRIMARY KEY (profile_id);

-- Create unique constraint on (user_id, user_type) so each user can have at most one of each type
ALTER TABLE profiles ADD CONSTRAINT unique_user_type UNIQUE (id, user_type);

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(id);
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON profiles(user_type);

-- Update RLS policies to work with new structure
DROP POLICY IF EXISTS "Users can insert their own profile." ON profiles;
DROP POLICY IF EXISTS "Users can update own profile." ON profiles;

CREATE POLICY "Users can insert their own profile." ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile." ON profiles
  FOR UPDATE USING (auth.uid() = id);
