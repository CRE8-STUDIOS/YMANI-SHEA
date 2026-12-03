<script>
	import { page } from '$app/state'

	let { overlay = false } = $props()

	const links = [
		{ href: '/digitals', label: 'Digitals' },
		{ href: '/portfolio', label: 'Portfolio' },
		{ href: '/work', label: 'Work' },
		{ href: '/contact', label: 'Contact' }
	]

	/** @param {string} href */
	const isActive = (href) => page.url.pathname === href || page.url.pathname.startsWith(`${href}/`)
</script>

<header class:overlay>
	<a class="logo" href="/">Nayome Kaia</a>

	<nav aria-label="Main">
		<ul>
			{#each links as { href, label }}
				<li>
					<a class="label" {href} aria-current={isActive(href) ? 'page' : undefined}>{label}</a>
				</li>
			{/each}
		</ul>
	</nav>
</header>

<style>
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-large);
		padding: var(--gap-large) var(--gutter);
		color: var(--color-text);
		view-transition-name: site-header;
	}

	.overlay {
		position: absolute;
		inset: 0 0 auto;
		z-index: 10;
		color: var(--color-light);
	}

	.overlay::before,
	.overlay::after {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		z-index: -1;
		height: clamp(8.75rem, 22vh, 15rem);
		pointer-events: none;
	}

	.overlay::before {
		background: linear-gradient(
			to bottom,
			hsl(from var(--color-shade) h s l / 0.72),
			hsl(from var(--color-shade) h s l / 0.45) 40%,
			hsl(from var(--color-shade) h s l / 0.15) 75%,
			transparent
		);
	}

	.overlay::after {
		backdrop-filter: blur(6px);
		mask-image: linear-gradient(to bottom, black 35%, transparent);
	}

	.logo {
		font-size: var(--text-logo-nav);
		font-weight: 800;
		line-height: 1;
		letter-spacing: -0.035em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--gap) clamp(1.5rem, 3vw, 3rem);
	}

	nav a {
		padding-bottom: 2px;
		background: linear-gradient(currentColor, currentColor) left bottom / 0 1px no-repeat;
		transition: background-size var(--fast) var(--ease);
	}

	nav a:hover,
	nav a[aria-current='page'] {
		background-size: 100% 1px;
	}

	@media (max-width: 760px) {
		header {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
