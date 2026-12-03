<script>
	import ProjectList from '#lib/admin/organisms/ProjectList.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { section, active, total, projects, categories } = $derived(data)
</script>

<svelte:head>
	<title>NAYOME KAIA | ADMIN | {section.toUpperCase()}</title>
</svelte:head>

<ProjectList {section} {active} {total} {projects} {categories} />
