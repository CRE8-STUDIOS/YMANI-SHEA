<script>
	import AdminHeader from '#lib/admin/organisms/AdminHeader.svelte'
	import Flash from '#lib/admin/atoms/Flash.svelte'

	let { children } = $props()
</script>

<AdminHeader />
<Flash />

<main>
	{@render children()}
</main>
