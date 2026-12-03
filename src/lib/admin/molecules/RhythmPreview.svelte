<script>
	import { pairHalves } from '#lib/utils/media.js'

	/** A small picture of the detail page: halves in pairs, full across the width. */
	/** @type {{ media: { url: string | null, kind: string, layout: string }[] }} */
	let { media } = $props()

	const rows = $derived(pairHalves(media))
</script>

<div class="preview" aria-label="Preview of the photo rhythm">
	{#each rows as row}
		<div class="row" class:full={row.full}>
			{#each row.items as item}
				<div class="frame">
					{#if item.url && item.kind === 'video'}
						<video src={item.url} muted></video>
					{:else if item.url}
						<img src={item.url} alt="" />
					{/if}
				</div>
			{/each}
		</div>
	{/each}
</div>

<style>
	.preview {
		display: grid;
		gap: 6px;
		width: min(100%, 320px);
		padding: 10px;
		background: var(--color-white);
		border: 1px solid var(--color-surface);
	}

	.row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 6px;
		padding-inline: 10px;
	}

	.full {
		grid-template-columns: 1fr;
		padding-inline: 0;
	}

	.frame {
		position: relative;
		aspect-ratio: 2 / 3;
		overflow: hidden;
		background: var(--color-surface);
	}

	.full .frame {
		aspect-ratio: 16 / 9;
	}

	img,
	video {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
</style>
