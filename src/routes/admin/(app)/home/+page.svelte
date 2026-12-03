<script>
	import HomeEditor from '#lib/admin/organisms/HomeEditor.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { video, url } = $derived(data)
</script>

<svelte:head>
	<title>YMANI SHEA | ADMIN | HOME</title>
</svelte:head>

<HomeEditor {video} {url} />
