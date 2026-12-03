<script>
	import { untrack } from 'svelte'
	import { page } from '$app/state'

	/** @param {Record<string, any> | null | undefined} form */
	const toFlash = (form) =>
		form?.message || form?.error ? { text: form.error ?? form.message, error: !!form.error } : null

	// Shown straight from the server after a form post without JavaScript
	let flash = $state(untrack(() => toFlash(page.form)))
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let timer

	// With JavaScript: keep the message itself (page.form can be cleared by a data
	// reload before the 3 seconds are over) and hide it after 3 seconds
	$effect(() => {
		const next = toFlash(page.form)
		if (next) flash = next
		clearTimeout(timer)
		timer = setTimeout(() => (flash = null), 3000)
	})
</script>

{#if flash}
	<p class="label" class:error={flash.error} role="status">{flash.text}</p>
{/if}

<style>
	p {
		position: fixed;
		top: var(--gap);
		left: 50%;
		z-index: 20;
		translate: -50% 0;
		padding: 0.9rem 1.6rem;
		color: var(--color-background);
		background: var(--color-text);
	}

	.error {
		background: var(--color-accent);
	}
</style>
