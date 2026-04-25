"use client";

import { createClient } from "@supabase/supabase-js";

/** عميل Supabase في المتصفح فقط — يتجاوز قيود اتصال Node بالسيرفر */
export function createBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
