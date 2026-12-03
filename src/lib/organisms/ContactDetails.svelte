<script>
	/**
	 * Contact text with my own email on the left, the agencies on the right.
	 * @type {{
	 * 	contactText: string | null,
	 * 	contactEmail: string | null,
	 * 	mother: { name: string, email: string | null }[],
	 * 	international: { country: string | null, name: string, email: string | null }[]
	 * }}
	 */
	let { contactText, contactEmail, mother, international } = $props()
</script>

<section>
	<h1 class="sr-only">Contact</h1>

	<div class="intro">
		<h2>Let's work together.</h2>
		<p>{contactText}</p>
		{#if contactEmail}
			<p class="email"><a href="mailto:{contactEmail}">{contactEmail}</a></p>
		{/if}
	</div>

	<div>
		<h2>Mother agency</h2>
		{#each mother as { name, email }}
			<p>
				{name}<br />
				<a href="mailto:{email}">{email}</a>
			</p>
		{/each}

		<h2>International agency</h2>
		{#each international as { country, name, email }}
			<p>
				<span class="label">{country}</span><br />
				{name}<br />
				<a href="mailto:{email}">{email}</a>
			</p>
		{/each}
	</div>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--gap-large);
		padding: clamp(2rem, 5vw, 4rem) var(--gutter) var(--section);
	}

	h2 {
		font-size: clamp(1.5rem, 0.5rem + 2.8vw, 3rem);
		margin-bottom: 0.6em;
	}

	p {
		font-size: clamp(1.125rem, 0.5rem + 1.6vw, 1.75rem);
		line-height: 1.2;
	}

	/* Same height as the agencies column, so the email ends level with its last line */
	.intro {
		display: flex;
		flex-direction: column;
	}

	.intro p {
		max-width: 22em;
	}

	.email {
		margin-top: auto;
		padding-top: 0.6em;
	}

	.email a {
		text-decoration: none;
	}

	.email a:hover {
		text-decoration: underline;
	}

	div:last-child p {
		text-transform: uppercase;
	}

	p + h2 {
		margin-top: clamp(2.5rem, 5vw, 4.5rem);
	}

	p + p {
		margin-top: 0.6em;
	}

	.label {
		font-size: 0.7em;
		font-weight: 800;
		letter-spacing: 0;
	}

	a {
		text-transform: lowercase;
		text-decoration: underline;
		text-underline-offset: 0.15em;
		overflow-wrap: anywhere;
	}

	@media (max-width: 600px) {
		section {
			grid-template-columns: 1fr;
			row-gap: clamp(2.5rem, 5vw, 4.5rem);
		}

		.email {
			margin-top: 0;
		}
	}
</style>
