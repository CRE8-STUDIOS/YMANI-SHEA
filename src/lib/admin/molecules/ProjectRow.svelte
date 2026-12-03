<script>
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'
	import MoveButtons from '#lib/admin/atoms/MoveButtons.svelte'

	/**
	 * @type {{
	 * 	project: { id: number, slug: string, title: string, subtitle: string | null, category: string | null, published: boolean, cover: string | null, cover2_path?: string | null },
	 * 	section: string,
	 * 	category?: string,
	 * 	first: boolean,
	 * 	last: boolean
	 * }}
	 */
	let { project, section, category, first, last } = $props()
</script>

<form method="POST" action="?/move" use:enhance={adminForm()}>
	<input type="hidden" name="id" value={project.id} />
	<a class="thumb" href="/admin/{section}/{project.id}">
		{#if project.cover}<img src={project.cover} alt="" />{/if}
		{#if project.cover2_path}<span class="label double">2×</span>{/if}
	</a>
	<div class="text">
		<a href="/admin/{section}/{project.id}"><strong>{project.title}</strong></a>
		{#if project.subtitle}<span>{project.subtitle}</span>{/if}
		<span class="label muted">{category ?? 'No category'}</span>
	</div>
	<span class="label" class:muted={!project.published}>
		{project.published ? 'Published' : 'Draft'}
	</span>
	<div class="actions">
		<MoveButtons action="?/move" {first} {last} />
		<a class="link label" href="/admin/{section}/{project.id}">Edit</a>
		{#if project.published}
			<a class="link label" href="/{section}/{project.slug}" target="_blank" rel="noopener">
				View on site ↗
			</a>
		{/if}
	</div>
</form>

<style>
	form {
		grid-template-columns: 4rem 1fr auto auto;
		align-items: center;
		gap: var(--gap-large);
		padding-block: var(--gap);
		border-top: 1px solid var(--color-surface);
	}

	.thumb {
		position: relative;
		aspect-ratio: 2 / 3;
		overflow: hidden;
		background: var(--color-surface);
	}

	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.double {
		position: absolute;
		top: 0.2rem;
		left: 0.2rem;
		padding: 0 0.3rem;
		background: var(--color-background);
	}

	.text {
		display: grid;
		gap: 0.15rem;
	}

	.muted {
		color: var(--color-muted);
	}

	.actions {
		gap: var(--gap);
	}

	@media (max-width: 760px) {
		form {
			grid-template-columns: 4rem 1fr;
		}

		form > .label,
		.actions {
			grid-column: 2;
		}
	}
</style>
