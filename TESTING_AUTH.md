# Testing OAuth Authentication

## Prerequisites
- ✅ Google OAuth configured in Supabase Auth settings
- ✅ Google Cloud Console project created with OAuth credentials
- ✅ OAuth credentials added to Supabase
- ✅ Authorized redirect URI added: `https://rdcrgavxobkpjgnjucis.supabase.co/auth/v1/callback`

## Testing Steps

### 1. Start Development Server
```bash
npm run dev
```

### 2. Test Unauthenticated State
1. Open browser to `http://localhost:3000`
2. **Expected**: Should redirect to `/login` page
3. **Verify**:
   - Login page displays with "Sign in with Google" button
   - Google logo is visible
   - Page has LexiLab branding

### 3. Test Protected Routes (Unauthenticated)
Try accessing these URLs directly:
- `http://localhost:3000/dashboard` → Should redirect to `/login`
- `http://localhost:3000/profile` → Should redirect to `/login`
- `http://localhost:3000/study/flashcards` → Should redirect to `/login`
- `http://localhost:3000/study/quiz` → Should redirect to `/login`

### 4. Test Google OAuth Flow
1. Click "Sign in with Google" button
2. **Expected**: Redirects to Google consent screen
3. Select your Google account
4. Grant permissions if prompted
5. **Expected**: Redirects back to app at `/dashboard`
6. **Verify**:
   - You're logged in
   - Navigation bar shows at top with your email
   - "Logout" button is visible
   - Dashboard loads correctly

### 5. Test Session Persistence
1. Refresh the page (F5)
2. **Expected**: You remain logged in
3. **Verify**: Navigation bar still shows, session maintained

### 6. Test First-Time User Flow
If this is your first login:
1. **Expected**: Nickname selector modal appears
2. Choose "Auto-Generate" or enter custom nickname
3. **Expected**: Avatar selector modal appears
4. Select an emoji avatar
5. **Expected**: Modals close, dashboard fully visible

### 7. Test Navigation Links
1. Click "Profile" in navigation
2. **Expected**: Redirects to `/profile`, shows your profile data
3. Click "Dashboard" in navigation
4. **Expected**: Returns to `/dashboard`

### 8. Test Logout
1. Click "Logout" button in navigation
2. **Expected**: Redirects to `/login` page
3. **Verify**: You're logged out (can't access protected routes)

### 9. Test Study Modes (Authenticated)
1. Log back in
2. From dashboard, click "Flashcards" card
3. **Expected**: Loads flashcard study mode
4. **Verify**: Navigation bar present, can navigate back
5. Go back to dashboard
6. Click "Quiz Mode" card
7. **Expected**: Loads quiz mode
8. **Verify**: Navigation bar present, questions load

### 10. Test Database User Creation
Check Supabase dashboard:
1. Go to Supabase dashboard → Table Editor → `users` table
2. **Verify**: Your user record exists with:
   - `google_user_id`: Your Google user ID
   - `email`: Your email address
   - `last_studied_week`: 1
   - `level`: 1
   - `total_xp`: 0
   - `leaderboard_visible`: true
   - `created_at`: Timestamp of first login

## Common Issues & Solutions

### Issue: "Error: auth_failed" in URL
**Cause**: OAuth credentials not configured correctly
**Fix**:
- Check Supabase Auth settings
- Verify redirect URI matches exactly
- Ensure OAuth credentials are correct

### Issue: Stuck in redirect loop
**Cause**: Middleware configuration issue
**Fix**:
- Check browser console for errors
- Verify `.env.local` has correct Supabase URL and keys
- Clear browser cookies and try again

### Issue: Login button doesn't redirect
**Cause**: OAuth provider not enabled
**Fix**:
- Verify Google OAuth is enabled in Supabase → Authentication → Providers
- Check browser console for error messages

### Issue: User record not created
**Cause**: Database permissions or callback handler issue
**Fix**:
- Check Supabase logs: Dashboard → Logs → Database
- Verify RLS policies allow inserts
- Check browser network tab for failed requests

## Environment Variables Check

Verify your `.env.local` file has:
```
NEXT_PUBLIC_SUPABASE_URL=https://rdcrgavxobkpjgnjucis.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

## Success Criteria
✅ Can log in with Google account
✅ Redirected to dashboard after login
✅ Session persists on page refresh
✅ Navigation bar shows user email
✅ Can access all protected routes
✅ Can log out successfully
✅ User record created in database
✅ Nickname/avatar onboarding works for new users

## Next Steps After Successful Testing
1. Test with multiple user accounts
2. Verify leaderboard visibility toggle
3. Test study modes with real content
4. Check progress tracking in database
