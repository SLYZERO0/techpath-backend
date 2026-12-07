// ─────────────────────────────────────────
//  database.js — Supabase client
// ─────────────────────────────────────────
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY  // Use service key on backend (not anon)
);

module.exports = supabase;
