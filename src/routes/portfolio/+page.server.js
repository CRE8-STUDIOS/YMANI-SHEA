import { error } from '@sveltejs/kit'
import { supabase, media } from '#lib/server/supabase.js'

/** The twin portfolio is a category of its own, shown apart below the filters */
const TWIN = 'twin'

/** @type {import('./$types').PageServerLoad} */
export async function load({ url }) {
	const database = supabase()

	const [categories, projects] = await Promise.all([
		database.from('categories').select('slug, name').eq('section', 'portfolio').order('sort_order'),
		database
			.from('projects')
			.select('slug, title, subtitle, category, cover_path, cover2_path')
			.eq('section', 'portfolio')
			.eq('published', true)
			.order('sort_order')
			.order('id')
	])

	if (categories.error) error(500, categories.error.message)
	if (projects.error) error(500, projects.error.message)

	const requested = url.searchParams.get('category')
	const category = categories.data.find(({ slug }) => slug === requested)
	const active = category?.slug ?? 'all'

	return {
		categories: categories.data.filter(({ slug }) => slug !== TWIN),
		twin: categories.data.find(({ slug }) => slug === TWIN),
		active,
		// The active category is written by hand over the title (not on ALL)
		note: category?.name,
		projects: projects.data
			.filter((project) =>
				active === 'all' ? project.category !== TWIN : project.category === active
			)
			.map((project) => ({
				href: `/portfolio/${project.slug}`,
				title: project.title,
				subtitle: project.subtitle,
				cover: media(project.cover_path),
				cover2: media(project.cover2_path)
			}))
	}
}
