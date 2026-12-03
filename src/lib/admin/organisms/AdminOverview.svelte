<script>
	/**
	 * One block per section of the site, linking to its editor.
	 * @type {{ sections: { slug: string, name: string, text: string, status: string }[] }}
	 */
	let { sections } = $props()
</script>

<h1>Admin</h1>

<ul>
	{#each sections as { slug, name, text, status }}
		<li>
			<a href="/admin/{slug}">
				<h2>{name}</h2>
				<p>{text}</p>
				<p class="label">{status ? `${status} · ` : ''}Edit →</p>
			</a>
		</li>
	{/each}
</ul>

<style>
	h1 {
		margin-bottom: var(--section);
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: var(--gap-large);
	}

	a {
		display: grid;
		gap: var(--gap);
		height: 100%;
		padding-top: var(--gap);
		border-top: 1px solid var(--color-text);
		transition: opacity var(--fast) var(--ease);
	}

	a:hover {
		opacity: 0.55;
	}

	h2 {
		margin: 0;
	}
</style>
