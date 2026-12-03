<script>
	import { reveal } from '#lib/actions/reveal.js'

	/**
	 * Portrait with the name, measurements, intro text and links.
	 * @type {{
	 * 	portrait: string | null,
	 * 	measurements: { label: string, value: string }[],
	 * 	intro: string[],
	 * 	links: { href: string, label: string, external?: boolean }[]
	 * }}
	 */
	let { portrait, measurements, intro, links } = $props()
</script>

<section class="split">
	<div class="portrait" use:reveal>
		{#if portrait}
			<img src={portrait} alt="Nayome Kaia" loading="eager" fetchpriority="high" />
		{/if}
	</div>

	<div class="info">
		<h1>Nayome <br />Kaia</h1>

		<div class="copy">
			<dl class="measurements">
				{#each measurements as { label, value }}
					<div class="label">
						<dt>{label}</dt>
						<dd>{value}</dd>
					</div>
				{/each}
			</dl>

			<div class="text">
				{#each intro as paragraph}
					<p>{paragraph}</p>
				{/each}
			</div>

			<nav class="links" aria-label="More">
				{#each links as { href, label, external }}
					<a
						class="label"
						{href}
						target={external ? '_blank' : undefined}
						rel={external ? 'noopener' : undefined}>{label}</a
					>
				{/each}
			</nav>
		</div>
	</div>
</section>

<style>
	section {
		margin-bottom: var(--section);
		padding-top: var(--gap-large);
	}

	.portrait {
		position: relative;
		aspect-ratio: 3 / 4;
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

	.info {
		display: flex;
		flex-direction: column;
		gap: calc(var(--gap-large) * 1.5);
	}

	.copy {
		display: flex;
		flex-direction: column;
		gap: inherit;
	}

	.measurements {
		display: grid;
		grid-auto-flow: column;
		grid-template-rows: repeat(4, auto);
		grid-auto-columns: 1fr;
		gap: 0.25em var(--gap);
	}

	dt,
	dd {
		display: inline;
	}

	dt::after {
		content: ':';
	}

	.text {
		max-width: 52ch;
		font-size: var(--text-label);
		line-height: 2;
		text-transform: uppercase;
	}

	.text p + p {
		margin-top: 2em;
	}

	.links {
		display: flex;
		justify-content: space-between;
		gap: var(--gap);
	}

	.links a {
		text-decoration: underline;
		text-underline-offset: 0.3em;
	}

	@media (min-width: 1025px) {
		.portrait {
			max-width: 560px;
		}

		.info {
			max-width: 760px;
			gap: clamp(2.5rem, 3vw, 3rem);
		}

		.measurements {
			grid-template-columns: repeat(3, auto);
			justify-content: space-between;
			gap: 0 var(--gap-large);
		}

		.measurements .label {
			line-height: 2.2;
		}

		.copy {
			width: 100%;
			max-width: 60ch;
			font-size: var(--text-label);
		}

		.text {
			width: 100%;
			max-width: none;
			line-height: 2.4;
		}
	}

	@media (max-width: 1024px) {
		.info {
			gap: var(--gap-large);
		}

		.measurements {
			grid-auto-flow: row;
			grid-template-rows: none;
			grid-template-columns: repeat(4, auto);
		}

		dt::after {
			content: '';
		}

		dt,
		dd {
			white-space: nowrap;
		}

		dt {
			margin-right: 0.4em;
		}
	}

	@media (min-width: 601px) and (max-width: 900px) {
		.measurements .label {
			font-size: min(var(--text-label), calc(1.45vw - 1px));
		}
	}

	/* Next to the text: as tall as the text column */
	@media (min-width: 601px) {
		.portrait {
			align-self: stretch;
			aspect-ratio: auto;
		}
	}

	@media (max-width: 600px) {
		section {
			padding-top: var(--gap);
		}

		.info {
			display: contents;
		}

		h1 {
			order: -1;
			font-size: clamp(2rem, 9vw, 3rem);
		}

		h1 br {
			display: none;
		}

		.measurements {
			grid-template-columns: repeat(2, 1fr);
		}

		.links {
			flex-wrap: wrap;
		}
	}
</style>
