<script>
	import AutoVideo from '#lib/molecules/AutoVideo.svelte'

	/** @type {{ video: string | null }} */
	let { video } = $props()
</script>

<section>
	<h1 class="sr-only">Nayome Kaia</h1>
	{#if video}
		<AutoVideo src={video} title="Nayome Kaia" overlay autoUnmute />
	{/if}
</section>

<style>
	section {
		position: relative;
		height: 100svh;
		overflow: hidden;
		background: var(--color-text);
	}
</style>
