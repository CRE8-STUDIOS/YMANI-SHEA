<script>
	import { reveal } from '#lib/actions/reveal.js'
	import SeeMore from '#lib/atoms/SeeMore.svelte'

	/**
	 * A project in the overview grid. With a second cover it spans the full row.
	 * The parent grid must have 2 columns; the card shares its rows (caption,
	 * photo, SEE MORE) with its neighbours through subgrid, so they line up.
	 * @type {{ href: string, title: string, subtitle?: string | null, cover?: string | null, cover2?: string | null, delay?: number }}
	 */
	let { href, title, subtitle, cover, cover2, delay = 0 } = $props()
</script>

{#snippet photo(/** @type {string | null | undefined} */ src)}
	<div class="photo">
		{#if src}<img {src} alt={title} loading="lazy" />{/if}
	</div>
{/snippet}

<a class="card" class:double={cover2} {href} use:reveal={delay}>
	<p class="label caption">{title}<br />{subtitle ?? ''}</p>
	{@render photo(cover)}
	{#if cover2}{@render photo(cover2)}{/if}
	<div class="more"><SeeMore /></div>
</a>

<style>
	.card {
		grid-row: span 3;
		display: grid;
		grid-template-rows: subgrid;
		row-gap: var(--gap);
	}

	.double {
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
	}

	.caption {
		grid-row: 1;
		grid-column: 1;
		align-self: end;
	}

	.photo {
		grid-row: 2;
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
		transition: transform 1.2s var(--ease);
	}

	.photo:hover img {
		transform: scale(1.06);
	}

	/* Under the last photo: column 1 of a single card, column 2 of a double one */
	.more {
		margin-top: var(--gap);
		grid-row: 3;
		grid-column: 1;
		justify-self: end;
	}

	.double .more {
		grid-column: 2;
	}

	@media (max-width: 600px) {
		.card {
			grid-row: auto;
			display: flex;
			flex-direction: column;
			gap: var(--gap);
		}

		.caption {
			align-self: flex-start;
		}

		.more {
			align-self: flex-end;
		}
	}
</style>
