<script>
	/** @type {{ action: string, first?: boolean, last?: boolean }} */
	let { action, first = false, last = false } = $props()
</script>

<span>
	<button
		class="label"
		formaction={action}
		formnovalidate
		name="dir"
		value="up"
		disabled={first}
		aria-label="Move up">↑</button
	>
	<button
		class="label"
		formaction={action}
		formnovalidate
		name="dir"
		value="down"
		disabled={last}
		aria-label="Move down">↓</button
	>
</span>

<style>
	span {
		display: inline-flex;
		gap: 0.25rem;
	}

	button {
		width: 2.2rem;
		height: 2.2rem;
		border: 1px solid var(--color-text);
	}

	button:disabled {
		opacity: 0.25;
		cursor: default;
	}
</style>
