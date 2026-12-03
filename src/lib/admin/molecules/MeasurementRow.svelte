<script>
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'
	import Field from '#lib/admin/atoms/Field.svelte'
	import MoveButtons from '#lib/admin/atoms/MoveButtons.svelte'
	import DeleteButton from '#lib/admin/atoms/DeleteButton.svelte'

	/** @type {{ row?: { id: number, label: string, value: string }, first?: boolean, last?: boolean }} */
	let { row, first, last } = $props()
</script>

<form method="POST" action="?/measurementSave" use:enhance={adminForm(!row)}>
	{#if row}<input type="hidden" name="id" value={row.id} />{/if}
	<Field label="Label" name="label" value={row?.label} required />
	<Field label="Value" name="value" value={row?.value} required />
	<div class="actions">
		<button class="button label">{row ? 'Save' : '+ Add measurement'}</button>
		{#if row}
			<MoveButtons action="?/measurementMove" {first} {last} />
			<DeleteButton action="?/measurementDelete" />
		{/if}
	</div>
</form>

<style>
	form {
		grid-template-columns: 1fr 1fr auto;
		align-items: end;
		padding-block: var(--gap);
		border-top: 1px solid var(--color-surface);
	}

	@media (max-width: 760px) {
		form {
			grid-template-columns: 1fr 1fr;
		}

		.actions {
			grid-column: 1 / -1;
		}
	}
</style>
