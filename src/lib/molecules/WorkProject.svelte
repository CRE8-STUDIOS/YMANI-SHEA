<script>
	import { reveal } from '#lib/actions/reveal.js'
	import SeeMore from '#lib/atoms/SeeMore.svelte'
	import AutoVideo from '#lib/molecules/AutoVideo.svelte'

	/**
	 * One project in the Work overview. The title link stretches over the whole block,
	 * so the block is clickable while the SOUND button of a commercial stays a separate button
	 * (a button inside a link is invalid HTML).
	 * `commercial`: one video across both columns instead of photo + press.
	 * @type {{
	 * 	href: string,
	 * 	title: string,
	 * 	subtitle?: string | null,
	 * 	designers?: string | null,
	 * 	description?: string | null,
	 * 	cover?: string | null,
	 * 	press?: string | null,
	 * 	video?: string | null,
	 * 	commercial?: boolean
	 * }}
	 */
	let { href, title, subtitle, designers, description, cover, press, video, commercial } = $props()

	// Without a press photo the cover stands alone with the text under it, in one
	// column of the overview: two of these sit side by side, their rows lined up
	const solo = $derived(!commercial && !press)
</script>

<article class:solo>
	<div class="head">
		<h2 class="heading-small"><a {href}>{title}</a></h2>
		{#if subtitle}<p class="label">{subtitle}</p>{/if}
		{#if designers}<p class="label">{designers}</p>{/if}
	</div>

	<div class="grid">
		{#if commercial && video}
			<div class="wide video" use:reveal>
				<AutoVideo src={video} {title} poster={cover} />
			</div>
		{:else}
			<!-- Photos are their own hidden links, so each one gets its own hover -->
			<a
				class="frame cover"
				class:wide={commercial}
				{href}
				tabindex="-1"
				aria-hidden="true"
				use:reveal
			>
				{#if cover}
					<img src={cover} alt={title} loading="lazy" />
				{/if}
			</a>
		{/if}

		{#if press && !commercial}
			<a class="frame press" {href} tabindex="-1" aria-hidden="true" use:reveal={120}>
				<img src={press} alt="{title} in the press" loading="lazy" />
			</a>
		{/if}

		<div class="info" use:reveal={120}>
			{#if description}<p class="label">{description}</p>{/if}
			<span class="more"><SeeMore /></span>
		</div>
	</div>
</article>

<style>
	/* The parent grid has 2 columns with the same gap as .grid, so the columns line up */
	article {
		position: relative;
		grid-column: 1 / -1;
	}

	/* The title link covers the whole block */
	h2 a::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}

	/* The video and its SOUND button sit above the stretched link */
	.video {
		position: relative;
		z-index: 2;
	}

	.head {
		margin-bottom: var(--gap);
	}

	/* Title, photo and text share rows with the neighbour through subgrid */
	article.solo {
		grid-column: auto;
		grid-row: span 3;
		display: grid;
		grid-template-rows: subgrid;
		row-gap: var(--gap);
	}

	.solo .head {
		align-self: end;
		margin-bottom: 0;
	}

	.solo .grid {
		display: contents;
	}

	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--gap) var(--gap-large);
	}

	/* Above the stretched title link */
	.frame {
		position: relative;
		z-index: 2;
		display: block;
		aspect-ratio: 2 / 3;
		overflow: hidden;
		background: var(--color-surface);
	}

	.wide {
		grid-column: 1 / -1;
	}

	.frame.wide {
		aspect-ratio: 16 / 9;
	}

	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.frame img {
		transition: transform 1.2s var(--ease);
	}

	.frame:hover img {
		transform: scale(1.06);
	}

	.press {
		background: var(--color-white);
		border: 1px solid var(--color-surface);
	}

	.press img {
		object-fit: contain;
	}

	.info {
		grid-column: 2;
		margin-top: var(--gap);
		display: flex;
		justify-content: space-between;
		align-items: start;
		gap: var(--gap-large);
	}

	.solo .info {
		grid-column: 1;
	}

	/* SEE MORE on the right under the cover, also without a description */
	.more {
		margin-left: auto;
	}

	.info p {
		max-width: 32ch;
	}

	@media (max-width: 600px) {
		.grid {
			grid-template-columns: 1fr;
		}

		.info {
			grid-column: auto;
		}

		article.solo {
			grid-row: auto;
			display: block;
		}

		.solo .head {
			margin-bottom: var(--gap);
		}

		.solo .grid {
			display: grid;
		}
	}
</style>
