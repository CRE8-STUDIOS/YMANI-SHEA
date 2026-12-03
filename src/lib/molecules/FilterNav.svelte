<script>
	import { page } from '$app/state'

	/** @type {{ items: { slug: string, name: string }[], active: string, extra?: { slug: string, name: string } }} */
	let { items, active, extra } = $props()
</script>

{#snippet link(
	/** @type {string} */ href,
	/** @type {string} */ name,
	/** @type {boolean} */ current
)}
	<a class="label" {href} aria-current={current ? 'page' : undefined} data-sveltekit-reset="false"
		>{name}{#if current}<svg
				class="circle"
				viewBox="0 0 100 40"
				preserveAspectRatio="none"
				aria-hidden="true"
			>
				<path
					pathLength="1"
					d="M88 5C66 -1 18 0 6 10C-3 19 3 36 44 38C83 40 101 31 98 17C95 6 74 1 50 3"
				/>
			</svg>{/if}</a
	>
{/snippet}

<nav aria-label="Filter">
	<ul>
		<li>{@render link(page.url.pathname, 'All', active === 'all')}</li>
		{#each items as { slug, name }}
			<li>{@render link(`?category=${slug}`, name, active === slug)}</li>
		{/each}
	</ul>

	{#if extra}
		<p class="extra">
			{@render link(`?category=${extra.slug}`, extra.name, active === extra.slug)}
		</p>
	{/if}
</nav>

<style>
	a {
		position: relative;
		display: inline-block;
		line-height: 1.5;
		transition: opacity var(--fast) var(--ease);
	}

	a:not([aria-current]):hover {
		opacity: 0.55;
	}

	.circle {
		position: absolute;
		top: -0.42em;
		left: -1.1em;
		width: calc(100% + 2.2em);
		height: calc(100% + 0.84em);
		max-width: none;
		overflow: visible;
		fill: none;
		stroke: var(--color-accent);
		stroke-width: 1.3;
		stroke-linecap: round;
		pointer-events: none;
	}

	/* Drawn in like a pen; hidden until then, or the round line cap shows as a dot */
	path {
		opacity: 0;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		animation: draw 0.75s cubic-bezier(0.55, 0.1, 0.35, 1) 0.1s forwards;
	}

	@keyframes draw {
		from {
			opacity: 1;
		}
		to {
			opacity: 1;
			stroke-dashoffset: 0;
		}
	}

	.extra {
		margin-top: 1.2em;
	}
</style>
