<script>
	import BackLink from '#lib/atoms/BackLink.svelte'

	/**
	 * Top of a portfolio detail page: back link, the project heading and its credits.
	 * @type {{ heading: string, credits: { role: string, name: string }[] }}
	 */
	let { heading, credits } = $props()
</script>

<div class="back">
	<BackLink fallback="/portfolio" />
</div>

<header>
	<h1 class="heading-small">{heading}</h1>
	<ul>
		{#each credits as { role, name }}
			<li class="label">{role}: {name}</li>
		{/each}
	</ul>
</header>

<style>
	.back {
		padding: var(--gap-large) var(--gutter) 0;
	}

	header {
		width: 100%;
		max-width: 420px;
		margin: var(--gap-large) auto calc(var(--gap-large) + clamp(1.5rem, 3vw, 3rem));
		padding-inline: var(--gutter);
		text-align: center;
	}

	h1 {
		margin-bottom: var(--gap);
	}
</style>
