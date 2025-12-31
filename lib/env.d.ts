// Environment variables type declaration
// This allows TypeScript to understand window.ENV for client-side env vars

interface WindowEnv {
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
  NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY?: string;
  NEXT_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID?: string;
  [key: string]: string | undefined;
}

declare global {
  interface Window {
    ENV?: WindowEnv;
  }
}

export {};
