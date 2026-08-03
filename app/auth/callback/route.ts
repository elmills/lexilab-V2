import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const origin = requestUrl.origin;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error('Error exchanging code for session:', error);
      return NextResponse.redirect(`${origin}/login?error=auth_failed`);
    }

    // Get user and create/update user record
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      // Check if user exists in users table
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('google_user_id', user.id)
        .single();

      if (!existingUser) {
        // Create new user record
        const { error: insertError } = await supabase
          .from('users')
          .insert({
            google_user_id: user.id,
            last_studied_week: 1,
            level: 1,
            total_points: 0,
            current_streak: 0,
            longest_streak: 0,
            leaderboard_opt_in: true,
          });

        if (insertError) {
          console.error('Error creating user record:', insertError);
        }
      }

      // Update streak on login
      await supabase.rpc('update_user_streak', { user_google_id: user.id });
    }
  }

  // Redirect to dashboard
  return NextResponse.redirect(`${origin}/dashboard`);
}
