import { requireAdmin } from '#lib/server/admin.js'

/** @type {import('./$types').LayoutServerLoad} */
export async function load({ locals }) {
	const user = await requireAdmin(locals)
	return { email: user.email }
}
