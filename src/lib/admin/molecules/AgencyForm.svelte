<script>
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'
	import Field from '#lib/admin/atoms/Field.svelte'
	import DeleteButton from '#lib/admin/atoms/DeleteButton.svelte'

	/**
	 * @type {{ agency?: { id: number, kind: string, country: string | null, name: string, email: string | null, sort_order: number } }}
	 */
	let { agency } = $props()

	const kinds = [
		{ value: 'mother', label: 'Mother' },
		{ value: 'international', label: 'International' }
	]
</script>

<form method="POST" action={agency ? '?/save' : '?/add'} use:enhance={adminForm(!agency)}>
	{#if agency}<input type="hidden" name="id" value={agency.id} />{/if}

	<div class="grid">
		<Field
			label="Kind"
			name="kind"
			type="select"
			options={kinds}
			value={agency?.kind ?? 'international'}
		/>
		<Field label="Country" name="country" value={agency?.country} />
		<Field label="Name" name="name" value={agency?.name} required />
		<Field label="Email" name="email" type="email" value={agency?.email} />
		<Field label="Order" name="sort_order" type="number" value={agency?.sort_order ?? 0} />
	</div>

	<div class="actions">
		<button class="button label">{agency ? 'Save' : '+ Add agency'}</button>
		{#if agency}<DeleteButton action="?/delete" />{/if}
	</div>
</form>

<style>
	form {
		padding-block: var(--gap-large);
		border-top: 1px solid var(--color-surface);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--gap-large);
	}

	@media (max-width: 600px) {
		.grid {
			grid-template-columns: 1fr;
		}
	}
</style>
