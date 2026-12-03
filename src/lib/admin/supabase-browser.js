import { createBrowserClient } from '@supabase/ssr'
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_KEY } from '$app/env/public'

/** @type {import('@supabase/supabase-js').SupabaseClient | undefined} */
let client

/** One browser client, sharing the admin's session cookie. Only call this in the browser. */
export const browserClient = () =>
	(client ??= createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_KEY))
