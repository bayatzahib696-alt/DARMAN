// Supabase browser client for DARMAN.
// Keep the keys in .env.local locally and Vercel/DreamHost environment variables online.
import { createClient } from "@supabase/supabase-js";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    console.error("Missing Supabase environment variables. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.");
}
export const supabase = createClient(SUPABASE_URL || "https://missing-supabase-url.supabase.co", SUPABASE_PUBLISHABLE_KEY || "missing-key", {
    auth: {
        storage: typeof window !== "undefined" ? window.localStorage : undefined,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
    },
});


