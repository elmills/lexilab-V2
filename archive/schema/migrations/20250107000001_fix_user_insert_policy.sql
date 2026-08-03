-- Fix RLS policy to allow authenticated users to insert their own user record
-- This allows the OAuth callback and client-side code to create user records

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- Create a new policy that allows any authenticated user to insert a record
-- with their own google_user_id
CREATE POLICY "Authenticated users can create own profile" ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = google_user_id);

-- Also ensure the policy name is descriptive
COMMENT ON POLICY "Authenticated users can create own profile" ON users
  IS 'Allows authenticated users to create their own user record during first login';
