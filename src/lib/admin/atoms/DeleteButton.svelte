<script>
	/**
	 * Delete with a confirmation inside the page, without JavaScript:
	 * <details> opens SURE? DELETE, which submits the form to `action`.
	 * @type {{ action: string, label?: string }}
	 */
	let { action, label = 'Delete' } = $props()
</script>

<details>
	<summary class="link danger label">
		<span class="closed">{label}</span>
		<span class="open">Cancel</span>
	</summary>
	<button class="link danger label" formaction={action} formnovalidate>Sure? {label}</button>
</details>

<style>
	details {
		display: inline-flex;
		flex-direction: row-reverse;
		flex-wrap: wrap;
		gap: var(--gap);
	}

	summary {
		list-style: none;
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	.open,
	details[open] .closed {
		display: none;
	}

	details[open] .open {
		display: inline;
		color: var(--color-text);
	}
</style>
