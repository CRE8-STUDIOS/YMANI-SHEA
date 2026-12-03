<script>
	import { onMount, untrack } from 'svelte'
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'

	/** @type {{ credits: { role: string, name: string }[] }} */
	let { credits } = $props()

	// Rows are edited locally and saved together as one list. There is always one empty
	// row at the end, so a credit can be added without JavaScript; empty rows are not saved.
	let rows = $state(untrack(() => [...credits.map((credit) => ({ ...credit })), blank()]))
	let enhanced = $state(false)

	onMount(() => (enhanced = true))

	function blank() {
		return { role: '', name: '' }
	}
</script>

<form method="POST" action="?/credits" use:enhance={adminForm()}>
	{#each rows as row, index}
		<div class="row">
			<label class="field">
				<span class="label">Role</span>
				<input name="role" bind:value={row.role} placeholder="Photographer" />
			</label>
			<label class="field">
				<span class="label">Name</span>
				<input name="name" bind:value={row.name} />
			</label>
			{#if enhanced}
				<button type="button" class="link danger label" onclick={() => rows.splice(index, 1)}>
					Delete
				</button>
			{/if}
		</div>
	{/each}

	{#if !enhanced}
		<p class="label hint">Fill in the empty row to add a credit, clear a row to delete it</p>
	{/if}

	<div class="actions">
		{#if enhanced}
			<button type="button" class="link label" onclick={() => rows.push(blank())}>
				+ Add credit
			</button>
		{/if}
		<button class="button label">Save</button>
	</div>
</form>

<style>
	.row {
		display: grid;
		grid-template-columns: 1fr 1fr auto;
		align-items: end;
		gap: var(--gap-large);
	}

	.hint {
		color: var(--color-muted);
	}

	@media (max-width: 600px) {
		.row {
			grid-template-columns: 1fr;
		}
	}
</style>
