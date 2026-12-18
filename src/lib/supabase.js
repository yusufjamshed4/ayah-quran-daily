import { createClient } from '@supabase/supabase-js';

const url = 'https://tlwdcwtivznxmrksoait.supabase.co';
const key = 'sb_publishable_SVXIifNkq0ic0RLKwjiTQA_E2mPRO9F';

export const isSupabaseConfigured = Boolean(url && key);
export const supabase = isSupabaseConfigured ? createClient(url, key) : null;

export const SUPABASE_SETUP_MESSAGE =
  'Supabase is not configured. Check src/lib/supabase.js';
