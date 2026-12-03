<script>
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'
	import FilterNav from '#lib/molecules/FilterNav.svelte'
	import Field from '#lib/admin/atoms/Field.svelte'
	import ProjectRow from '#lib/admin/molecules/ProjectRow.svelte'
	import CategoryRow from '#lib/admin/molecules/CategoryRow.svelte'

	/**
	 * Portfolio or Work in the admin: new project, the project list and the categories.
	 * @type {{
	 * 	section: string,
	 * 	active: string,
	 * 	total: number,
	 * 	projects: (import('svelte').ComponentProps<typeof ProjectRow>['project'] & { categoryName?: string })[],
	 * 	categories: { slug: string, name: string, used: number }[]
	 * }}
	 */
	let { section, active, total, projects, categories } = $props()

	const filtered = $derived(active !== 'all')
</script>

<h1>{section}</h1>

<section>
	<h2>New project</h2>
	<form method="POST" action="?/create" use:enhance={adminForm(true)}>
		<Field label="Title" name="title" required />
		<div class="actions">
			<button class="button label">+ New project</button>
		</div>
	</form>
</section>

<section>
	<h2>Projects <span class="label">({total})</span></h2>
	<div class="filter">
		<FilterNav items={categories} {active} />
	</div>
	{#each projects as project, index (project.id)}
		<ProjectRow
			{project}
			{section}
			category={project.categoryName}
			first={filtered || index === 0}
			last={filtered || index === projects.length - 1}
		/>
	{:else}
		<p class="label">No projects yet</p>
	{/each}
	{#if filtered}
		<p class="label hint">Choose All to change the order</p>
	{/if}
</section>

<section>
	<h2>Categories</h2>
	{#each categories as category, index (category.slug)}
		<CategoryRow {category} first={index === 0} last={index === categories.length - 1} />
	{/each}
	<CategoryRow />
</section>

<style>
	h1 {
		margin-bottom: var(--section);
	}

	.filter {
		margin-bottom: var(--gap-large);
	}

	.hint {
		margin-top: var(--gap);
		color: var(--color-muted);
	}
</style>
