<script>
	import PageTop from '#lib/organisms/PageTop.svelte'
	import WorkList from '#lib/organisms/WorkList.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { categories, active, title, projects } = $derived(data)
</script>

<svelte:head>
	<title>NAYOME KAIA | WORK</title>
</svelte:head>

<PageTop {categories} {active} {title} />
<WorkList {projects} />
