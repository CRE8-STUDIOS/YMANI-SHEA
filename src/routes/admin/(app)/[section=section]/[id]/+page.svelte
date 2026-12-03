<script>
	import ProjectForm from '#lib/admin/organisms/ProjectForm.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()
</script>

<svelte:head>
	<title>NAYOME KAIA | ADMIN | {data.project.title.toUpperCase()}</title>
</svelte:head>

<!-- Fresh form state per project (uploads and credits keep local state) -->
{#key data.project.id}
	<ProjectForm {data} />
{/key}
