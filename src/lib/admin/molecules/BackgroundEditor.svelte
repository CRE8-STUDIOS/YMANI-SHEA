<script>
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'
	import MediaUpload from '#lib/admin/molecules/MediaUpload.svelte'
	import { isDark, isHex } from '#lib/utils/background.js'

	/**
	 * The background of a project's detail page: the site default, a colour or
	 * a blurred photo. Action: `?/background`.
	 * @type {{
	 * 	saved: import('#lib/utils/background.js').SavedBackground | null,
	 * 	photo: string | null,
	 * 	folder: string
	 * }}
	 */
	let { saved, photo, folder } = $props()

	const modes = [
		{ value: '', label: 'Default', hint: 'The normal site background' },
		{ value: 'color', label: 'Colour', hint: 'Pick any colour' },
		{ value: 'photo', label: 'Photo', hint: 'A photo, always blurred' }
	]

	let mode = $state('')
	let color = $state('#f7f4ec')
	$effect.pre(() => {
		mode = saved?.mode ?? ''
		color =
			saved?.mode === 'color' && isHex(saved.color)
				? /** @type {string} */ (saved.color)
				: '#f7f4ec'
	})

	const swatch = $derived(mode === 'color' ? color : '')
</script>

<form method="POST" action="?/background" enctype="multipart/form-data" use:enhance={adminForm()}>
	<fieldset>
		<legend class="label">Background of the detail page</legend>
		<div class="modes">
			{#each modes as option}
				<label class="mode" class:active={mode === option.value}>
					<input type="radio" name="mode" value={option.value} bind:group={mode} />
					<span class="label">{option.label}</span>
					<span class="hint">{option.hint}</span>
				</label>
			{/each}
		</div>
	</fieldset>

	{#if mode === 'color'}
		<label class="field">
			<span class="label">Colour</span>
			<input class="picker" type="color" name="color" bind:value={color} />
		</label>
	{:else if mode === 'photo'}
		<MediaUpload name="bg" value={saved?.path} src={photo} {folder} />
		<p class="label hint">Empty: the hero or cover photo is used. Text turns light on it.</p>
	{/if}

	{#if swatch}
		<div class="preview" style:--swatch={swatch} class:dark={isDark(swatch)}>
			<span class="label">Preview · {swatch}</span>
		</div>
	{/if}

	<div class="actions">
		<button class="button label">Save</button>
	</div>
</form>

<style>
	fieldset {
		border: 0;
	}

	legend {
		margin-bottom: var(--gap);
	}

	.modes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: var(--gap);
	}

	.mode {
		display: grid;
		gap: 0.3rem;
		padding: var(--gap);
		border: 1px solid var(--color-surface);
		cursor: pointer;
	}

	.mode.active {
		border-color: var(--color-text);
	}

	.mode input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}

	.mode:has(input:focus-visible) {
		outline: 2px solid var(--color-accent);
	}

	.hint {
		color: var(--color-muted);
		font-size: var(--text-label);
	}

	.picker {
		width: 6rem;
		height: 3rem;
		padding: 0;
		border: 1px solid var(--color-text);
		cursor: pointer;
	}

	.preview {
		display: grid;
		place-items: center;
		width: min(100%, 420px);
		aspect-ratio: 4 / 1;
		background: var(--swatch);
		color: var(--color-text);
	}

	.preview.dark {
		color: var(--color-light);
	}
</style>
