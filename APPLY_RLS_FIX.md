# Fix RLS Policy for User Creation

## Problem
Users exist in Supabase Auth but cannot create records in the `users` table due to overly restrictive RLS policy.

**Error:** The current policy requires checking if `auth.uid() = google_user_id` in the users table, but the user doesn't exist yet - chicken and egg problem!

## Solution
Update the RLS policy to allow authenticated users to insert their own record.

## How to Apply the Fix

### Option 1: Using Supabase CLI (Recommended)
```bash
# Make sure you're in the project directory
cd /mnt/c/Users/elmil/OneDrive/Documents/DevCode/lexilab

# Apply the migration
supabase db push
```

### Option 2: Using Supabase Dashboard
1. Go to Supabase Dashboard → **SQL Editor**
2. Create a new query
3. Copy and paste the contents of:
   `supabase/migrations/20250107000001_fix_user_insert_policy.sql`
4. Click **Run**

### Option 3: Manual SQL Execution
Run this SQL directly in Supabase SQL Editor:

```sql
-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- Create a new policy that allows any authenticated user to insert a record
-- with their own google_user_id
CREATE POLICY "Authenticated users can create own profile" ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = google_user_id);
```

## Verify the Fix

### 1. Check Policy in Supabase
- Go to **Table Editor** → `users` table → **Policies** tab
- Should see: "Authenticated users can create own profile"
- Policy should show `TO authenticated` role

### 2. Test User Creation
1. Log out from your app
2. Delete your user record from the `users` table (keep Auth record)
3. Log in again with Google OAuth
4. Check the `users` table - your record should now be created automatically

### 3. Verify in Browser Console
After login, check browser console for any errors related to user creation. Should see no errors.

## What Changed

**Before:**
```sql
CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT
  WITH CHECK (auth.uid()::text = google_user_id);
```
- ❌ Blocks all inserts (no `TO authenticated`)
- ❌ Policy applies to all roles including anon

**After:**
```sql
CREATE POLICY "Authenticated users can create own profile" ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = google_user_id);
```
- ✅ Explicitly allows authenticated users
- ✅ Users can only create records with their own `google_user_id`
- ✅ Prevents users from creating records for other users

## Rollback (if needed)
If you need to revert:

```sql
DROP POLICY IF EXISTS "Authenticated users can create own profile" ON users;

CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT
  WITH CHECK (auth.uid()::text = google_user_id);
```

## Additional Notes
- This fix maintains security - users can only create their own record
- The `WITH CHECK` clause ensures `google_user_id` matches `auth.uid()`
- This is a standard pattern for user onboarding in Supabase
- No changes needed to application code
