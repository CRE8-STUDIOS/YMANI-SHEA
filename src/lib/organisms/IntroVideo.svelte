<script>
	import { reveal } from '#lib/actions/reveal.js'
	import AutoVideo from '#lib/molecules/AutoVideo.svelte'

	/** The introduction video, with a placeholder until one is uploaded. @type {{ video: string | null }} */
	let { video } = $props()
</script>

<section>
	<h2 class="label">Introduction video</h2>
	<div class="player" use:reveal>
		{#if video}
			<AutoVideo src={video} title="Introduction video" />
		{:else}
			<div class="placeholder"></div>
		{/if}
	</div>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--gap-large);
		margin-bottom: var(--section);
		padding-inline: var(--gutter);
	}

	h2 {
		font-weight: 400;
	}

	.player {
		width: 100%;
	}

	.placeholder {
		aspect-ratio: 16 / 9;
		background: var(--color-surface);
	}

	@media (max-width: 1024px) {
		section {
			max-width: 900px;
			margin-inline: auto;
		}
	}
</style>
