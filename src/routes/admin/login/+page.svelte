<script>
	import LoginForm from '#lib/admin/organisms/LoginForm.svelte'

	/** @type {import('./$types').PageProps} */
	let { data, form } = $props()

	const { denied } = $derived(data)
</script>

<svelte:head>
	<title>NAYOME KAIA | ADMIN LOGIN</title>
</svelte:head>

<LoginForm {denied} {form} />
