import { fail, redirect } from '@sveltejs/kit'

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, url }) {
	const user = await locals.getUser()
	if (user) {
		const { data: isAdmin } = await locals.supabase.rpc('is_admin')
		if (isAdmin) redirect(303, '/admin')
	}
	return { denied: url.searchParams.has('denied') }
}

/** @type {import('./$types').Actions} */
export const actions = {
	login: async ({ request, locals }) => {
		const form = await request.formData()
		const email = String(form.get('email') ?? '').trim()
		const password = String(form.get('password') ?? '')

		const { error } = await locals.supabase.auth.signInWithPassword({ email, password })
		if (error) return fail(400, { email, error: 'Wrong email or password' })

		redirect(303, '/admin')
	},

	logout: async ({ locals }) => {
		await locals.supabase.auth.signOut()
		redirect(303, '/admin/login')
	}
}
