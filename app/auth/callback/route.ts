import { getSupabaseClient } from "@/lib/supabase/client";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") || "/dashboard";

  if (code) {
    const supabase = getSupabaseClient();

    // Exchange the code for a session
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Get the user
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        // Create or update the profile
        const { error: profileError } = await supabase
          .from("profiles")
          .upsert(
            {
              user_id: user.id,
              full_name:
                user.user_metadata.full_name || user.email?.split("@")[0],
              avatar_url: user.user_metadata.avatar_url,
              email: user.email,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: "user_id",
              ignoreDuplicates: false,
            }
          );

        // Create default user settings
        await supabase
          .from("user_settings")
          .upsert(
            {
              user_id: user.id,
              sidebar_collapsed: false,
              calendar_panel_width: 350,
              projects_panel_height: 45,
              notes_panel_height: 55,
              theme: "light",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: "user_id",
              ignoreDuplicates: false,
            }
          );

        if (profileError) {
          console.error("Error creating profile:", profileError);
        }
      }

      // Redirect to the app
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // If there's an error, redirect to auth page
  return NextResponse.redirect(`${origin}/auth`);
}
