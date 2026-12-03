<script>
	import { reveal } from '#lib/actions/reveal.js'
	import { pairHalves } from '#lib/utils/media.js'
	import AutoVideo from '#lib/molecules/AutoVideo.svelte'

	/**
	 * The photos and videos of a detail page: 'half' items in pairs, 'full' items edge to edge.
	 * `label`: an optional heading above it, e.g. BEHIND THE SCENES.
	 * @type {{ media: { src: string | null, kind: string, layout: string, alt?: string | null }[], alt?: string, label?: string }}
	 */
	let { media, alt = '', label } = $props()

	const rows = $derived(pairHalves(media))
</script>

{#if rows.length}
	<section class:labelled={label} aria-label={label ? undefined : 'Photos'}>
		{#if label}<h2 class="label">{label}</h2>{/if}

		<div class="rows">
			{#each rows as row}
				<div class={row.full ? 'full' : 'pair'}>
					{#each row.items as item, index}
						<div
							class="frame"
							class:photo-frame={!row.full && item.kind !== 'video'}
							use:reveal={index * 120}
						>
							{#if item.kind === 'video'}
								<AutoVideo src={item.src ?? ''} title={item.alt || alt} overlay />
							{:else}
								<img src={item.src} alt={item.alt || alt} loading="lazy" />
							{/if}
						</div>
					{/each}
				</div>
			{/each}
		</div>
	</section>
{/if}

<style>
	section {
		margin-bottom: var(--section);
	}

	.rows {
		display: flex;
		flex-direction: column;
		gap: clamp(1.5rem, 3vw, 3rem);
	}

	.labelled {
		margin-top: var(--section);
	}

	h2 {
		margin-bottom: var(--gap-large);
		padding-inline: var(--gutter);
		font-weight: 400;
	}

	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--gap-large);
		padding-inline: var(--gutter);
	}

	.frame {
		position: relative;
		overflow: hidden;
		aspect-ratio: 2 / 3;
		background: var(--color-surface);
	}

	.full .frame {
		aspect-ratio: 16 / 9;
	}

	.frame.photo-frame {
		aspect-ratio: 3 / 4;
		background: none;
	}

	.full img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	@media (max-width: 600px) {
		.pair {
			grid-template-columns: 1fr;
			gap: clamp(1.5rem, 3vw, 3rem);
		}
	}
</style>
