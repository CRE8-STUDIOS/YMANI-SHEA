<script>
	import PageBackground from '#lib/organisms/PageBackground.svelte'
	import WorkHero from '#lib/organisms/WorkHero.svelte'
	import VideoBlock from '#lib/organisms/VideoBlock.svelte'
	import MediaStory from '#lib/organisms/MediaStory.svelte'

	/** @type {import('./$types').PageProps} */
	let { data } = $props()

	const { title, commercial, hero, video, poster, media } = $derived(data)
</script>

<svelte:head>
	<title>NAYOME KAIA | {title.toUpperCase()}</title>
</svelte:head>

{#if data.background}<PageBackground {...data.background} />{/if}

<WorkHero {...hero} />
{#if video}
	<VideoBlock {video} {title} {poster} label="Video show" />
{/if}
<MediaStory {media} alt={title} label={commercial ? 'Behind the scenes' : undefined} />
