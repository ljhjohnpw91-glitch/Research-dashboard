/// <reference types="vite/client" />
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Helper to get supabase client with environment variables or localStorage fallback
export function getSupabaseCredentials() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const storedUrl = localStorage.getItem('klab_supabase_url');
  const storedKey = localStorage.getItem('klab_supabase_key');

  const url = storedUrl || envUrl || '';
  const key = storedKey || envKey || '';

  return { url, key };
}

export function saveSupabaseCredentials(url: string, key: string) {
  localStorage.setItem('klab_supabase_url', url.trim());
  localStorage.setItem('klab_supabase_key', key.trim());
}

let cachedClient: SupabaseClient | null = null;
let lastUrl = '';
let lastKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const { url, key } = getSupabaseCredentials();
  if (!url || !key) {
    return null;
  }
  if (!cachedClient || lastUrl !== url || lastKey !== key) {
    try {
      cachedClient = createClient(url, key);
      lastUrl = url;
      lastKey = key;
    } catch (e) {
      console.error('Failed to initialize Supabase client:', e);
      return null;
    }
  }
  return cachedClient;
}
