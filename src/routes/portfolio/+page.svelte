<script>
	import PageTop from '#lib/organisms/PageTop.svelte'
	import ProjectGrid from '#lib/organisms/ProjectGrid.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { categories, twin, active, note, projects } = $derived(data)
</script>

<svelte:head>
	<title>NAYOME KAIA | PORTFOLIO</title>
</svelte:head>

<PageTop {categories} {active} extra={twin} title={'Port\nfolio'} {note} />
<ProjectGrid {projects} />
