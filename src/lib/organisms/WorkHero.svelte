<script>
	import BackLink from '#lib/atoms/BackLink.svelte'
	import AutoVideo from '#lib/molecules/AutoVideo.svelte'

	/**
	 * Full-screen top of a work detail page: a photo, or for a commercial its video.
	 * A commercial's video stands on its own: the title is only there for screen readers and search.
	 * @type {{
	 * 	title: string,
	 * 	subtitle?: string | null,
	 * 	designers?: string | null,
	 * 	photo?: string | null,
	 * 	video?: string | null,
	 * 	poster?: string | null,
	 * 	label?: string | null,
	 * 	note?: string | null,
	 * 	commercial?: boolean
	 * }}
	 */
	let { title, subtitle, designers, photo, video, poster, label, note, commercial } = $props()

	// A label that is a link is shown as SHOW REPORT
	const link = $derived(label && /^https?:\/\//i.test(label) ? label : null)
</script>

<section class:playing={!!video}>
	{#if video}
		<AutoVideo src={video} {title} {poster} overlay />
	{:else if photo}
		<img src={photo} alt={title} fetchpriority="high" />
	{/if}

	<div class="content">
		<div class="top">
			<BackLink fallback="/work" />
			{#if subtitle}<p class="label">{subtitle}</p>{/if}
		</div>

		<div class="center">
			<h1 class:sr-only={commercial}>{title}</h1>
			{#if designers && !commercial}<p class="label">{designers}</p>{/if}
		</div>

		<div class="bottom">
			{#if link}
				<a class="label report" href={link} target="_blank" rel="noopener">Show report</a>
			{:else if label}
				<p class="label">{label}</p>
			{/if}
			{#if note}<p class="label note">{note}</p>{/if}
		</div>
	</div>
</section>

<style>
	section {
		position: relative;
		height: 100svh;
		min-height: 520px;
		margin-bottom: var(--section);
		overflow: hidden;
		background: var(--color-shade);
		color: var(--color-light);
	}

	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.content {
		position: relative;
		display: grid;
		grid-template-rows: 1fr auto 1fr;
		height: 100%;
		padding: var(--gutter);
		background: hsl(from var(--color-shade) h s l / 0.18);
	}

	.top {
		position: relative;
		z-index: 11; /* above the header's shadow layer */
		align-self: start;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--gap);
		margin-top: calc(var(--header-height) - var(--gutter));
	}

	/* Video hero: clicks go through the texts to the SOUND button */
	.playing .content {
		pointer-events: none;
	}

	.playing .top,
	.playing .report {
		pointer-events: auto;
	}

	/* The underline slides away on hover */
	.report {
		padding-bottom: 0.2em;
		background: linear-gradient(currentColor, currentColor) left bottom / 100% 1px no-repeat;
		transition: background-size 0.7s var(--ease);
	}

	.report:hover,
	.report:focus-visible {
		background-size: 0 1px;
		background-position: right bottom;
	}

	/* Above the SOUND button (one label line + gap) */
	.playing .note {
		margin-bottom: calc(var(--text-label) * 1.6 + var(--gap));
	}

	.center {
		text-align: center;
	}

	h1 {
		margin-bottom: var(--gap);
		font-size: var(--text-h3);
		line-height: 1.05;
	}

	.bottom {
		align-self: end;
		display: flex;
		justify-content: space-between;
		align-items: end;
		gap: var(--gap-large);
	}

	.note {
		max-width: 20ch;
		margin-left: auto;
		text-align: right;
	}
</style>
