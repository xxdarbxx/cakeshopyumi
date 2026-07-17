import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './config.js';

// Relies on the Supabase UMD build being loaded first via a plain <script> tag
// (see index.html / admin pages), which is a single request instead of the
// ~10 chained ES-module sub-requests an `esm.sh` import would trigger.
export const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
