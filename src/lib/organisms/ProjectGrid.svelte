<script>
	import ProjectCard from '#lib/molecules/ProjectCard.svelte'

	/**
	 * The portfolio overview: two columns; a project with two covers takes the full row.
	 * @type {{ projects: { href: string, title: string, subtitle?: string | null, cover?: string | null, cover2?: string | null }[] }}
	 */
	let { projects } = $props()
</script>

<section aria-label="Projects">
	{#each projects as project, index (project.href)}
		<ProjectCard {...project} delay={(index % 2) * 120} />
	{:else}
		<p class="label">No projects yet</p>
	{/each}
</section>

<style>
	section {
		display: grid;
		grid-template-columns: 1fr 1fr;
		grid-auto-flow: row dense;
		gap: var(--section) clamp(1.5rem, 5vw, 5rem);
		margin-bottom: var(--section);
		padding-inline: var(--gutter);
	}

	@media (max-width: 600px) {
		section {
			grid-template-columns: 1fr;
		}
	}
</style>
