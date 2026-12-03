import { error } from '@sveltejs/kit'
import { supabase } from '#lib/server/supabase.js'

/** @type {import('./$types').PageServerLoad} */
export async function load() {
	const database = supabase()

	const [profile, agencies] = await Promise.all([
		database.from('profile').select('contact_text, contact_email').single(),
		database.from('agencies').select('kind, country, name, email').order('sort_order')
	])

	if (profile.error) error(500, profile.error.message)
	if (agencies.error) error(500, agencies.error.message)

	return {
		contactText: profile.data.contact_text,
		contactEmail: profile.data.contact_email,
		mother: agencies.data.filter((a) => a.kind === 'mother'),
		international: agencies.data.filter((a) => a.kind === 'international')
	}
}
