import { createClient } from '@supabase/supabase-js'
import { error } from '@sveltejs/kit'
import { SUPABASE_URL, SUPABASE_KEY } from '$app/env/private'

/** @type {import('@supabase/supabase-js').SupabaseClient | undefined} */
let client

export function supabase() {
	if (!SUPABASE_URL || !SUPABASE_KEY) {
		error(500, 'Supabase is not configured: set SUPABASE_URL and SUPABASE_KEY in .env')
	}
	return (client ??= createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } }))
}

/** @param {string | null | undefined} path */
export const media = (path) => {
	if (!path) return null
	if (/^https?:\/\//.test(path)) return path
	return `${SUPABASE_URL}/storage/v1/object/public/media/${path}`
}
