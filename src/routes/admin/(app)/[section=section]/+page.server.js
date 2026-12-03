import { error, fail, redirect } from '@sveltejs/kit'
import { media } from '#lib/server/supabase.js'
import {
	done,
	nextOrder,
	reorder,
	requireAdmin,
	slugify,
	text,
	uniqueSlug
} from '#lib/server/admin.js'

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, params, url }) {
	const { section } = params
	const [categories, projects] = await Promise.all([
		locals.supabase
			.from('categories')
			.select('slug, name')
			.eq('section', section)
			.order('sort_order')
			.order('slug'),
		locals.supabase
			.from('projects')
			.select('id, slug, title, subtitle, category, published, cover_path, cover2_path')
			.eq('section', section)
			.order('sort_order')
			.order('id')
	])
	if (categories.error) error(500, categories.error.message)
	if (projects.error) error(500, projects.error.message)

	const slug = url.searchParams.get('category')
	const active = categories.data.some((category) => category.slug === slug)
		? /** @type {string} */ (slug)
		: 'all'

	/** @type {Record<string, number>} */
	const used = {}
	for (const { category } of projects.data) {
		if (category) used[category] = (used[category] ?? 0) + 1
	}
	const names = Object.fromEntries(categories.data.map(({ slug, name }) => [slug, name]))

	return {
		section,
		active,
		categories: categories.data.map((category) => ({
			...category,
			used: used[category.slug] ?? 0
		})),
		projects: projects.data
			.filter((project) => active === 'all' || project.category === active)
			.map((project) => ({
				...project,
				cover: media(project.cover_path),
				categoryName: project.category ? names[project.category] : undefined
			})),
		total: projects.data.length
	}
}

/** @type {import('./$types').Actions} */
export const actions = {
	create: async ({ request, locals, params }) => {
		await requireAdmin(locals)
		const title = text(await request.formData(), 'title')
		if (!title) return fail(400, { error: 'Title is required' })

		const { section } = params
		const slug = await uniqueSlug(locals, 'projects', slugify(title), { scope: { section } })
		const { data, error: loadError } = await locals.supabase
			.from('projects')
			.insert({
				section,
				slug,
				title,
				published: false,
				sort_order: await nextOrder(locals, 'projects', { section })
			})
			.select('id')
			.single()
		if (loadError) return fail(500, { error: loadError.message })
		redirect(303, `/admin/${section}/${data.id}`)
	},

	move: async ({ request, locals, params }) => {
		await requireAdmin(locals)
		return reorder(locals, 'projects', await request.formData(), {
			scope: { section: params.section }
		})
	},

	categoryAdd: async ({ request, locals, params }) => {
		await requireAdmin(locals)
		const name = text(await request.formData(), 'name')
		if (!name) return fail(400, { error: 'Name is required' })

		const { section } = params
		// Category slugs are unique across both sections ('editorial' vs 'work-editorial')
		const slug = await uniqueSlug(locals, 'categories', slugify(name))
		return done(
			await locals.supabase
				.from('categories')
				.insert({
					slug,
					name,
					section,
					sort_order: await nextOrder(locals, 'categories', { section })
				})
				.select('slug')
		)
	},

	categorySave: async ({ request, locals }) => {
		await requireAdmin(locals)
		const form = await request.formData()
		const name = text(form, 'name')
		if (!name) return fail(400, { error: 'Name is required' })
		return done(
			await locals.supabase
				.from('categories')
				.update({ name })
				.eq('slug', text(form, 'id'))
				.select('slug')
		)
	},

	categoryMove: async ({ request, locals, params }) => {
		await requireAdmin(locals)
		return reorder(locals, 'categories', await request.formData(), {
			scope: { section: params.section },
			key: 'slug'
		})
	},

	categoryDelete: async ({ request, locals }) => {
		await requireAdmin(locals)
		const slug = text(await request.formData(), 'id')
		const { count } = await locals.supabase
			.from('projects')
			.select('id', { count: 'exact', head: true })
			.eq('category', slug)
		if (count) return fail(400, { error: `In use by ${count} project${count === 1 ? '' : 's'}` })
		return done(
			await locals.supabase.from('categories').delete().eq('slug', slug).select('slug'),
			'Deleted ✓'
		)
	}
}
