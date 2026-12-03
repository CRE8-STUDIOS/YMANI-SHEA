<script>
	import { enhance } from '$app/forms'
	import { onMount, tick } from 'svelte'
	import { uploadFile } from '#lib/admin/upload.js'
	import { adminForm } from '#lib/admin/enhance.js'

	/**
	 * Uploads several files, then posts their paths (and kinds) to a form action.
	 * Without JavaScript the files themselves are sent with UPLOAD and the server uploads them.
	 * @type {{ action: string, folder: string, accept?: string, label?: string, limit?: number }}
	 */
	let { action, folder, accept = 'image/*', label = 'Upload photos', limit = Infinity } = $props()

	/** @type {HTMLFormElement | undefined} */
	let form = $state()
	/** @type {{ path: string, kind: string }[]} */
	let uploaded = $state([])
	let status = $state('')
	/** @type {string[]} */
	let errors = $state([])
	let enhanced = $state(false)

	onMount(() => (enhanced = true))

	/** @param {Event & { currentTarget: HTMLInputElement }} event */
	async function choose(event) {
		const chosen = [...(event.currentTarget.files ?? [])]
		const files = chosen.slice(0, limit)
		// The files are uploaded here, so the form must not send them again
		event.currentTarget.value = ''
		if (!files.length) return

		uploaded = []
		errors =
			chosen.length > files.length
				? [`Only ${limit} more fit — the first ${limit} were uploaded`]
				: []
		for (const [index, file] of files.entries()) {
			status = `Uploading ${index + 1}/${files.length}…`
			try {
				const { path, kind } = await uploadFile(file, folder)
				uploaded.push({ path, kind })
			} catch (uploadError) {
				errors.push(`${file.name}: ${/** @type {Error} */ (uploadError).message}`)
			}
		}
		status = ''
		if (uploaded.length) {
			await tick()
			form?.requestSubmit()
		}
	}
</script>

<form
	bind:this={form}
	method="POST"
	{action}
	enctype="multipart/form-data"
	use:enhance={adminForm(true)}
>
	{#each uploaded as { path, kind }}
		<input type="hidden" name="path" value={path} />
		<input type="hidden" name="kind" value={kind} />
	{/each}

	<div class="actions">
		<label class="file">
			<span class="label">{label}</span>
			<input type="file" name="files" {accept} multiple onchange={choose} />
		</label>
		<!-- With JavaScript the upload starts as soon as files are chosen -->
		{#if !enhanced}<button class="button label">Upload</button>{/if}
		{#if status}<span class="label" role="status">{status}</span>{/if}
	</div>

	{#each errors as message}
		<p class="label danger" role="alert">{message}</p>
	{/each}
</form>

<style>
	.file {
		display: grid;
		gap: 0.25rem;
	}

	.file input {
		padding: 0;
		border: 0;
		font-size: var(--text-label);
	}

	.file input::file-selector-button {
		margin-right: var(--gap);
		padding: 0.9rem 1.6rem;
		border: 0;
		background: var(--color-text);
		color: var(--color-background);
		font: inherit;
		letter-spacing: var(--tracking);
		text-transform: uppercase;
		cursor: pointer;
	}
</style>
