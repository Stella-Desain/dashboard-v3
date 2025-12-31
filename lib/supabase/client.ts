import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

// Environment variables - support both prefixed and non-prefixed versions
const getEnv = (key: string): string | undefined => {
  // Check for NEXT_PUBLIC_ prefix first
  if (typeof window !== 'undefined') {
    return window.ENV?.[key] as string | undefined;
  }
  // Server-side: check both versions
  return process.env[key] || process.env[`NEXT_PUBLIC_${key}`];
};

const SUPABASE_URL = getEnv('SUPABASE_URL') || '';
const SUPABASE_ANON_KEY = getEnv('SUPABASE_ANON_KEY') || '';

// Client-side singleton
let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.warn('Supabase credentials not configured');
    // Return a mock client for development
    return createClient('https://demo.supabase.co', 'demo-key');
  }

  if (typeof window !== 'undefined') {
    if (!clientInstance) {
      clientInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return clientInstance;
  }

  // Server-side: create a new client for each call
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// Convenience exports
export const supabase = getSupabaseClient;

export function from<T = any>(table: string) {
  return getSupabaseClient().from<T>(table);
}

export const auth = {
  getSession: () => getSupabaseClient().auth.getSession(),
  signInWithOAuth: (options: any) => getSupabaseClient().auth.signInWithOAuth(options),
  signInWithPassword: (options: any) => getSupabaseClient().auth.signInWithPassword(options),
  signUp: (options: any) => getSupabaseClient().auth.signUp(options),
  signOut: () => getSupabaseClient().auth.signOut(),
  getUser: () => getSupabaseClient().auth.getUser(),
  exchangeCodeForSession: (code: string) => getSupabaseClient().auth.exchangeCodeForSession(code),
  onAuthStateChange: (callback: any) => getSupabaseClient().auth.onAuthStateChange(callback),
};

export type { SupabaseClient };
