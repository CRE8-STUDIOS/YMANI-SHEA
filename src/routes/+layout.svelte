<script>
	import { page } from '$app/state'
	import { onNavigate } from '$app/navigation'
	import Header from '#lib/organisms/Header.svelte'

	let { children } = $props()

	const overlay = $derived(page.data.overlay ?? false)
	const admin = $derived(page.route.id?.startsWith('/admin') ?? false)

	// Page transitions between site pages; not for filters on the same page or the admin
	onNavigate((navigation) => {
		const from = navigation.from?.url
		const to = navigation.to?.url
		if (!document.startViewTransition || !from || !to) return
		if (from.pathname === to.pathname) return
		if (from.pathname.startsWith('/admin') || to.pathname.startsWith('/admin')) return
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve()
				await navigation.complete
			})
		})
	})
</script>

{#if admin}
	{@render children()}
{:else}
	<Header {overlay} />
	<main>
		{@render children()}
	</main>
{/if}
