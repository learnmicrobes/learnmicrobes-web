import { createClient } from '@supabase/supabase-js';
import { browserSessionStorage } from './sessionStorage';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const sessionStore = browserSessionStorage(supabaseUrl);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string, {
      auth: {
        storage: sessionStore?.storage,
        persistSession: Boolean(sessionStore),
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;
