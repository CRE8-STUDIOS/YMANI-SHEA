<script>
	import { page } from '$app/state'
	import { sections } from '#lib/admin/sections.js'

	const links = [{ href: '/admin', label: 'Overview' }].concat(
		sections.map((s) => ({ href: `/admin/${s.slug}`, label: s.name }))
	)

	/** @param {string} href */
	const isActive = (href) =>
		href === '/admin' ? page.url.pathname === href : page.url.pathname.startsWith(href)
</script>

<header>
	<a class="logo" href="/admin">Nayome Kaia <span class="label">Admin</span></a>

	<nav aria-label="Admin">
		{#each links as { href, label }}
			<a class="label" {href} aria-current={isActive(href) ? 'page' : undefined}>{label}</a>
		{/each}
	</nav>

	<div class="right">
		<a class="label" href="/" target="_blank" rel="noopener">View site ↗</a>
		<form method="POST" action="/admin/login?/logout">
			<button class="label">Log out</button>
		</form>
	</div>
</header>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap) var(--gap-large);
		padding: var(--gap-large) var(--gutter);
	}

	.logo {
		font-size: var(--text-logo);
		font-weight: 800;
		line-height: 1;
		letter-spacing: -0.035em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.logo .label {
		margin-left: 0.6em;
		font-size: var(--text-label);
		font-weight: 400;
		letter-spacing: var(--tracking);
		vertical-align: middle;
	}

	nav,
	.right {
		display: flex;
		flex-wrap: wrap;
		gap: var(--gap) clamp(1rem, 2vw, 2rem);
	}

	nav a,
	.right a,
	.right button {
		padding-bottom: 2px;
		background: linear-gradient(currentColor, currentColor) left bottom / 0 1px no-repeat;
		transition: background-size var(--fast) var(--ease);
	}

	nav a:hover,
	nav a[aria-current='page'],
	.right a:hover,
	.right button:hover {
		background-size: 100% 1px;
	}
</style>
