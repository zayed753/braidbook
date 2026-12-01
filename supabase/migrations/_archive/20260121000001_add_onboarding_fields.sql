-- Migration: Add onboarding fields to profiles table
-- Run this if the profiles table already exists

-- Add email column
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email TEXT;

-- Add phone column
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone TEXT;

-- Add braider onboarding fields
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS website TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS categories TEXT[];
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS service_locations TEXT[];
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS address JSONB;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS current_software TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS referral_source TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE;
