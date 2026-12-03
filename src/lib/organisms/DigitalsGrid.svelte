<script>
	import { reveal } from '#lib/actions/reveal.js'

	/** The four digitals, 2×2 edge to edge (one column on mobile). @type {{ photos: { src: string | null, alt: string | null }[] }} */
	let { photos } = $props()
</script>

<section aria-label="Digitals">
	{#each photos as { src, alt }, index}
		<div class="photo" use:reveal={(index % 2) * 120}>
			{#if src}
				<img {src} alt={alt || 'Nayome Kaia digital'} loading="lazy" />
			{/if}
		</div>
	{/each}
</section>

<style>
	section {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--gap-large);
		margin-block: var(--section);
	}

	.photo {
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

	@media (min-width: 1025px) {
		.photo {
			aspect-ratio: 3 / 4;
		}
	}

	@media (max-width: 600px) {
		section {
			grid-template-columns: 1fr;
			gap: var(--gap);
			padding-inline: var(--gutter);
		}
	}
</style>
