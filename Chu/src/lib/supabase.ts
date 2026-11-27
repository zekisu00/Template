import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);
export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;

export type Role = 'admin' | 'editor';
export type Category = { id: string; name: string; slug: string; description: string | null };
export type Artwork = {
  id: string;
  title: string;
  slug: string;
  description: string;
  image_url: string;
  category_id: string | null;
  category?: Category | null;
  created_at: string;
  published: boolean;
  featured: boolean;
};
export type News = {
  id: string;
  title: string;
  body: string;
  published_at: string | null;
  published: boolean;
  created_at: string;
};
export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  created_at: string;
};
export type AdminActivity = {
  id: string;
  actor_id: string | null;
  actor?: { display_name: string } | null;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  entity: string;
  entity_id: string | null;
  details: Record<string, string>;
  created_at: string;
};
export type SiteSetting = { key: string; value: string; updated_at: string };
