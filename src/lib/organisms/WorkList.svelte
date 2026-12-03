<script>
	import WorkProject from '#lib/molecules/WorkProject.svelte'

	/** @type {{ projects: import('svelte').ComponentProps<typeof WorkProject>[] }} */
	let { projects } = $props()
</script>

<section aria-label="Projects">
	{#each projects as project (project.href)}
		<WorkProject {...project} />
	{:else}
		<p class="label">No projects yet</p>
	{/each}
</section>

<style>
	section {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--section) var(--gap-large);
		margin-bottom: var(--section);
		padding-inline: var(--gutter);
	}

	p {
		grid-column: 1 / -1;
	}

	@media (max-width: 600px) {
		section {
			grid-template-columns: 1fr;
		}
	}
</style>
