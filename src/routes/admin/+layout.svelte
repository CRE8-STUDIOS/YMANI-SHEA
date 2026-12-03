<script>
	import '#lib/admin/admin.css'

	let { children } = $props()
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="admin">
	{@render children()}
</div>
