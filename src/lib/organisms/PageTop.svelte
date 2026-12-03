<script>
	import FilterNav from '#lib/molecules/FilterNav.svelte'
	import Twins from '#lib/molecules/Twins.svelte'

	/**
	 * `note`: handwritten in red over the title (Portfolio shows the active category this way).
	 * @type {{ categories: { slug: string, name: string }[], active: string, extra?: { slug: string, name: string }, title: string, note?: string }}
	 */
	let { categories, active, extra, title, note } = $props()

	// Twin portfolio gets two stick figures after the word
	const twin = $derived(!!extra && active === extra.slug)
</script>

<section>
	<FilterNav items={categories} {active} {extra} />
	<h1>
		{title}
		{#key note}
			{#if note}<span class="note"
					>{note}{#if twin}<Twins />{/if}</span
				>{/if}
		{/key}
	</h1>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: 9fr minmax(min-content, 4fr);
		align-items: start;
		gap: var(--gap-large);
		padding: var(--gap-large) var(--gutter) 0;
		margin-bottom: var(--section);
	}

	h1 {
		position: relative;
		width: fit-content;
		color: var(--color-grey);
		white-space: pre-line;
	}

	.note {
		position: absolute;
		top: 50%;
		left: 50%;
		translate: -50% -62%; /* handwriting sits low in its box */
		rotate: -8deg;
		font-family: var(--font-hand);
		font-size: 0.75em;
		font-weight: 400;
		line-height: 1;
		letter-spacing: 0;
		text-transform: none;
		white-space: nowrap;
		color: var(--color-accent);
		animation: write 1.1s cubic-bezier(0.45, 0.05, 0.4, 1) 0.35s backwards;
	}

	@keyframes write {
		from {
			clip-path: inset(-30% 100% -30% -5%);
		}
		to {
			clip-path: inset(-30% -5% -30% -5%);
		}
	}

	@media (max-width: 1024px) {
		section {
			grid-template-columns: 1fr;
		}

		h1 {
			order: -1;
		}
	}

	@media (max-width: 600px) {
		.note {
			font-size: 0.62em;
		}
	}
</style>
