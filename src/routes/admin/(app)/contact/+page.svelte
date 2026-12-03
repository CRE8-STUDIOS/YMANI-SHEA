<script>
	import ContactEditor from '#lib/admin/organisms/ContactEditor.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { contactText, contactEmail, agencies } = $derived(data)
</script>

<svelte:head>
	<title>NAYOME KAIA | ADMIN | CONTACT</title>
</svelte:head>

<ContactEditor {contactText} {contactEmail} {agencies} />
