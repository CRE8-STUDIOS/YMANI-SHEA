<script>
	import AdminOverview from '#lib/admin/organisms/AdminOverview.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { sections } = $derived(data)
</script>

<svelte:head>
	<title>NAYOME KAIA | ADMIN</title>
</svelte:head>

<AdminOverview {sections} />
