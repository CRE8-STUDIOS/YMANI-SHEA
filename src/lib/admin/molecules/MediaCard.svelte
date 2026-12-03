<script>
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'
	import Field from '#lib/admin/atoms/Field.svelte'
	import MoveButtons from '#lib/admin/atoms/MoveButtons.svelte'
	import DeleteButton from '#lib/admin/atoms/DeleteButton.svelte'

	/**
	 * One photo/video in a list, with alt text, order and delete. Actions are
	 * `?/{prefix}Save`, `?/{prefix}Move` and `?/{prefix}Delete`; `layout` adds the HALF/FULL choice.
	 * Order: the ↑ ↓ buttons, a typed position, or dragging onto another card.
	 * @type {{
	 * 	item: { id: number, url: string | null, alt: string | null, kind?: string, layout?: string },
	 * 	prefix: string,
	 * 	index: number,
	 * 	count: number,
	 * 	first: boolean,
	 * 	last: boolean
	 * }}
	 */
	let { item, prefix, index, count, first, last } = $props()

	/** Only cards of the same list accept a drop */
	const dragType = $derived(`application/x-media-${prefix}`.toLowerCase())
	let over = $state(false)

	/**
	 * Submits a card's own move form with a new position.
	 * @param {HTMLFormElement | null} form
	 * @param {number} position 1 = first
	 */
	function moveTo(form, position) {
		const field = form?.querySelector('input[name="to"]')
		const button = form?.querySelector('button[data-move]')
		if (!form || !(field instanceof HTMLInputElement) || !(button instanceof HTMLButtonElement)) {
			return
		}
		field.value = String(position)
		form.requestSubmit(button)
	}

	/** @param {Event & { currentTarget: HTMLInputElement }} event */
	function typed(event) {
		const position = Number(event.currentTarget.value)
		if (position !== index + 1) moveTo(event.currentTarget.form, position)
	}

	/** @param {KeyboardEvent & { currentTarget: HTMLInputElement }} event */
	function enter(event) {
		if (event.key !== 'Enter') return
		event.preventDefault() // Enter would otherwise press Save
		event.currentTarget.blur() // triggers change
	}

	/** @param {DragEvent} event */
	function dragStart(event) {
		if (!event.dataTransfer) return
		event.dataTransfer.setData(dragType, String(item.id))
		event.dataTransfer.effectAllowed = 'move'
	}

	/** @param {DragEvent} event */
	function dragOver(event) {
		if (!event.dataTransfer?.types.includes(dragType)) return
		event.preventDefault()
		event.dataTransfer.dropEffect = 'move'
		over = true
	}

	/** @param {DragEvent} event */
	function drop(event) {
		over = false
		const id = event.dataTransfer?.getData(dragType)
		if (!id || id === String(item.id)) return
		event.preventDefault()
		moveTo(document.querySelector(`form[data-card="${prefix}-${id}"]`), index + 1)
	}

	const layouts = [
		{ value: 'half', label: 'Half' },
		{ value: 'full', label: 'Full' }
	]
</script>

<form
	method="POST"
	action="?/{prefix}Save"
	use:enhance={adminForm()}
	data-card="{prefix}-{item.id}"
	class:over
	ondragover={dragOver}
	ondragleave={() => (over = false)}
	ondrop={drop}
>
	<input type="hidden" name="id" value={item.id} />
	<button hidden formaction="?/{prefix}Move" formnovalidate data-move>Move</button>
	<div
		class="thumb"
		role="group"
		aria-label="Photo {index + 1}"
		draggable="true"
		ondragstart={dragStart}
		title="Drag onto another photo to move it"
	>
		{#if item.url && item.kind === 'video'}
			<video src={item.url} muted loop playsinline autoplay></video>
		{:else if item.url}
			<img src={item.url} alt={item.alt ?? ''} />
		{/if}
		{#key index}
			<input
				class="label position"
				type="number"
				name="to"
				min="1"
				max={count}
				value={index + 1}
				aria-label="Position (1 is first)"
				title="Type a position and press Enter"
				onchange={typed}
				onkeydown={enter}
			/>
		{/key}
	</div>
	{#if item.layout}
		<Field label="Layout" name="layout" type="select" options={layouts} value={item.layout} />
	{/if}
	<Field label="Alt text" name="alt" value={item.alt} />
	<div class="actions">
		<button class="button label">Save</button>
		<MoveButtons action="?/{prefix}Move" {first} {last} />
		<DeleteButton action="?/{prefix}Delete" />
	</div>
</form>

<style>
	form {
		gap: var(--gap);
		align-content: start;
	}

	.thumb {
		position: relative;
		cursor: grab;
		aspect-ratio: 2 / 3;
		overflow: hidden;
		background: var(--color-surface);
	}

	img,
	video {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.position {
		position: absolute;
		top: 0.4rem;
		left: 0.4rem;
		width: 3.2rem;
		padding: 0.2rem 0.4rem;
		border: 1px solid var(--color-text);
		background: var(--color-background);
		cursor: text;
	}

	/* A photo dragged over this one will take its place */
	.over .thumb {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}

	.actions {
		gap: var(--gap);
	}
</style>
