<script>
	/**
	 * Custom background of a detail page (colour or blurred photo). The colours go in
	 * a <style> in <head>, which is removed when you leave the page. The loader only
	 * passes valid #rrggbb colours.
	 * @type {import('#lib/utils/background.js').PageBackground}
	 */
	let { color, photo, dark } = $props()

	const theme = $derived(
		[
			`--color-background: ${color};`,
			`--color-surface: hsl(from ${color} h s calc(l ${dark ? '+ 7' : '- 7'}));`,
			dark
				? [
						'--color-text: var(--color-light);',
						'--color-muted: hsl(from var(--color-light) h s l / 0.68);',
						'--color-grey: hsl(from var(--color-light) h s l / 0.3);'
					].join(' ')
				: ''
		].join(' ')
	)
</script>

<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html `<style>:root { ${theme} }</style>`}
</svelte:head>

{#if photo}
	<div class="photo" aria-hidden="true" style:background-image="url('{photo}')"></div>
{/if}

<style>
	/* Tinted so light text stays readable */
	.photo {
		position: fixed;
		inset: -8%;
		z-index: -1;
		background: center / cover no-repeat;
		filter: blur(56px) saturate(1.1);
		pointer-events: none;
	}

	.photo::after {
		content: '';
		position: absolute;
		inset: 0;
		background: hsl(from var(--color-shade) h s l / 0.38);
	}
</style>
