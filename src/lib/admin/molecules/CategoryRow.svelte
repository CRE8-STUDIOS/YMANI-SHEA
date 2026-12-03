<script>
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'
	import Field from '#lib/admin/atoms/Field.svelte'
	import MoveButtons from '#lib/admin/atoms/MoveButtons.svelte'
	import DeleteButton from '#lib/admin/atoms/DeleteButton.svelte'

	/** @type {{ category?: { slug: string, name: string, used: number }, first?: boolean, last?: boolean }} */
	let { category, first, last } = $props()
</script>

<form
	method="POST"
	action={category ? '?/categorySave' : '?/categoryAdd'}
	use:enhance={adminForm(!category)}
>
	{#if category}<input type="hidden" name="id" value={category.slug} />{/if}
	<Field
		label={category ? `Name (${category.slug})` : 'New category'}
		name="name"
		value={category?.name}
		required
	/>
	<div class="actions">
		<button class="button label">{category ? 'Save' : '+ Add category'}</button>
		{#if category}
			<MoveButtons action="?/categoryMove" {first} {last} />
			{#if category.used}
				<span class="label muted"
					>In use by {category.used} project{category.used === 1 ? '' : 's'}</span
				>
			{:else}
				<DeleteButton action="?/categoryDelete" />
			{/if}
		{/if}
	</div>
</form>

<style>
	form {
		grid-template-columns: 1fr auto;
		align-items: end;
		padding-block: var(--gap);
		border-top: 1px solid var(--color-surface);
	}

	.actions {
		gap: var(--gap);
	}

	.muted {
		color: var(--color-muted);
	}

	@media (max-width: 760px) {
		form {
			grid-template-columns: 1fr;
		}
	}
</style>
