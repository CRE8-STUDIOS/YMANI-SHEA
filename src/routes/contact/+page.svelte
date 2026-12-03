<script>
	import ContactDetails from '#lib/organisms/ContactDetails.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { contactText, contactEmail, mother, international } = $derived(data)
</script>

<svelte:head>
	<title>NAYOME KAIA | CONTACT</title>
</svelte:head>

<ContactDetails {contactText} {contactEmail} {mother} {international} />
