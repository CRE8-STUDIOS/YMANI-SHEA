import { error, fail } from '@sveltejs/kit'
import { done, requireAdmin, text } from '#lib/server/admin.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	const [profile, agencies] = await Promise.all([
		locals.supabase.from('profile').select('contact_text, contact_email').eq('id', 1).single(),
		locals.supabase
			.from('agencies')
			.select('id, kind, country, name, email, sort_order')
			.order('sort_order')
	])

	if (profile.error) error(500, profile.error.message)
	if (agencies.error) error(500, agencies.error.message)

	return {
		contactText: profile.data.contact_text ?? '',
		contactEmail: profile.data.contact_email ?? '',
		agencies: agencies.data
	}
}

/** @param {FormData} form */
function readAgency(form) {
	const agency = {
		kind: text(form, 'kind') === 'mother' ? 'mother' : 'international',
		country: text(form, 'country') || null,
		name: text(form, 'name'),
		email: text(form, 'email') || null,
		sort_order: Number.parseInt(text(form, 'sort_order'), 10) || 0
	}

	if (!agency.name) return { error: 'Name is required' }
	if (agency.email && !EMAIL.test(agency.email)) {
		return { error: 'Email is not valid' }
	}
	return { agency }
}

/** @type {import('./$types').Actions} */
export const actions = {
	text: async ({ request, locals }) => {
		await requireAdmin(locals)
		const form = await request.formData()
		const contact_text = text(form, 'contact_text')
		const contact_email = text(form, 'contact_email').toLowerCase() || null
		if (contact_email && !EMAIL.test(contact_email)) {
			return fail(400, { error: 'Email is not valid' })
		}
		return done(
			await locals.supabase
				.from('profile')
				.update({ contact_text, contact_email })
				.eq('id', 1)
				.select('id')
		)
	},

	save: async ({ request, locals }) => {
		await requireAdmin(locals)
		const form = await request.formData()
		const result = readAgency(form)
		if (!result.agency) return fail(400, { error: result.error })
		return done(
			await locals.supabase
				.from('agencies')
				.update(result.agency)
				.eq('id', form.get('id'))
				.select('id')
		)
	},

	add: async ({ request, locals }) => {
		await requireAdmin(locals)
		const result = readAgency(await request.formData())
		if (!result.agency) return fail(400, { error: result.error })
		return done(await locals.supabase.from('agencies').insert(result.agency).select('id'))
	},

	delete: async ({ request, locals }) => {
		await requireAdmin(locals)
		const form = await request.formData()
		const result = await locals.supabase
			.from('agencies')
			.delete()
			.eq('id', form.get('id'))
			.select('id')
		return done(result, 'Deleted ✓')
	}
}
