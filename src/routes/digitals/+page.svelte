<script>
	import DigitalsIntro from '#lib/organisms/DigitalsIntro.svelte'
	import DigitalsGrid from '#lib/organisms/DigitalsGrid.svelte'
	import IntroVideo from '#lib/organisms/IntroVideo.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { portrait, measurements, intro, links, photos, video } = $derived(data)
</script>

<svelte:head>
	<title>NAYOME KAIA | DIGITALS</title>
</svelte:head>

<DigitalsIntro {portrait} {measurements} {intro} {links} />
<DigitalsGrid {photos} />
<IntroVideo {video} />
