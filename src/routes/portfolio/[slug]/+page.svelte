<script>
	import PageBackground from '#lib/organisms/PageBackground.svelte'
	import ProjectCredits from '#lib/organisms/ProjectCredits.svelte'
	import VideoBlock from '#lib/organisms/VideoBlock.svelte'
	import MediaStory from '#lib/organisms/MediaStory.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { title, heading, credits, video, media } = $derived(data)
</script>

<svelte:head>
	<title>NAYOME KAIA | {title.toUpperCase()}</title>
</svelte:head>

{#if data.background}<PageBackground {...data.background} />{/if}

<ProjectCredits {heading} {credits} />
{#if video}
	<VideoBlock {video} {title} />
{/if}
<MediaStory {media} alt={title} />
