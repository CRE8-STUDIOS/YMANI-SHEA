<script>
	import DigitalsEditor from '#lib/admin/organisms/DigitalsEditor.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { profile, measurements, max, digitals } = $derived(data)
</script>

<svelte:head>
	<title>YMANI SHEA | ADMIN | DIGITALS</title>
</svelte:head>

<DigitalsEditor {profile} {measurements} {max} {digitals} />
