import { sections } from '#lib/admin/sections.js'

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	/** @param {string} section */
	const countProjects = async (section) => {
		const { count } = await locals.supabase
			.from('projects')
			.select('id', { count: 'exact', head: true })
			.eq('section', section)
		return count ?? 0
	}

	const [portfolio, work] = await Promise.all([countProjects('portfolio'), countProjects('work')])
	/** @type {Record<string, number>} */
	const counts = { portfolio, work }

	return {
		// "3 projects" for the sections that have projects
		sections: sections.map((section) => {
			const count = counts[section.slug]
			const status = count === undefined ? '' : `${count} project${count === 1 ? '' : 's'}`
			return { ...section, status }
		})
	}
}
