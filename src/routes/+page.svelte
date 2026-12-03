<script>
	import HomeVideo from '#lib/organisms/HomeVideo.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { video } = $derived(data)
</script>

<svelte:head>
	<title>YMANI SHEA</title>
</svelte:head>

<HomeVideo {video} />
