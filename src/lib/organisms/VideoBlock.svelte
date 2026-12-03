<script>
	import { reveal } from '#lib/actions/reveal.js'
	import AutoVideo from '#lib/molecules/AutoVideo.svelte'

	/**
	 * The main video of a detail page. With a `label` (e.g. VIDEO SHOW) it stands
	 * apart as its own section; without it follows the credits closely.
	 * @type {{ video: string, title: string, poster?: string | null, label?: string }}
	 */
	let { video, title, poster, label } = $props()
</script>

<section class:labelled={label} aria-label={label ?? 'Video'}>
	{#if label}<h2 class="label">{label}</h2>{/if}
	<div use:reveal>
		<AutoVideo src={video} {title} {poster} />
	</div>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--gap);
		margin-bottom: clamp(1.5rem, 3vw, 3rem);
		padding-inline: var(--gutter);
	}

	.labelled {
		margin-block: var(--section);
	}

	h2 {
		font-weight: 400;
	}
</style>
