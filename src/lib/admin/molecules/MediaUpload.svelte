<script>
	import { uploadFile } from '#lib/admin/upload.js'
	import { embedUrl, isVideo } from '#lib/utils/video.js'

	/**
	 * A photo/video field inside a form. With JavaScript the file is uploaded straight
	 * away (photos made smaller first) and SAVE stores its path; without JavaScript the
	 * chosen file is sent with SAVE and uploaded by the server. The form needs
	 * enctype="multipart/form-data". REMOVE submits the form with remove={name}.
	 * @type {{
	 * 	name: string,
	 * 	value?: string | null,
	 * 	src?: string | null,
	 * 	folder: string,
	 * 	accept?: 'image' | 'video' | 'any',
	 * 	link?: boolean,
	 * 	max?: number,
	 * 	fit?: 'cover' | 'contain'
	 * }}
	 */
	let { name, value, src, folder, accept = 'image', link = false, max, fit = 'cover' } = $props()

	const isLink = (/** @type {string | null | undefined} */ text) =>
		!!text && /^https?:\/\//.test(text)

	let path = $state('')
	/** @type {string | null | undefined} */
	let url = $state()
	let pasted = $state('')
	let status = $state('')
	let error = $state('')

	const embed = $derived(embedUrl(pasted))
	// 'any' takes a photo or a video: preview by what was chosen or saved
	const showVideo = $derived(accept === 'video' || isVideo(path || value))
	const kinds = $derived(accept === 'any' ? 'image/*,video/*' : `${accept}/*`)
	const noun = $derived(
		accept === 'video' ? 'video' : accept === 'any' ? 'photo or video' : 'photo'
	)

	// Follow the saved value (on load and after every SAVE or REMOVE)
	$effect.pre(() => {
		const saved = value ?? ''
		path = isLink(saved) ? '' : saved
		url = isLink(saved) ? null : src
		pasted = isLink(saved) ? saved : ''
		status = ''
	})

	/** @param {Event & { currentTarget: HTMLInputElement }} event */
	async function choose(event) {
		const file = event.currentTarget.files?.[0]
		// The file is uploaded here, so the form must not send it again
		event.currentTarget.value = ''
		if (!file) return

		error = ''
		status = 'Uploading…'
		try {
			const uploaded = await uploadFile(file, folder, { max })
			path = uploaded.path
			url = uploaded.url
			pasted = ''
			status = 'Uploaded — click save'
		} catch (uploadError) {
			error = /** @type {Error} */ (uploadError).message
			status = ''
		}
	}
</script>

<div class="upload">
	<div class="preview" class:contain={fit === 'contain'}>
		{#if embed}
			<iframe src={embed} title="Video preview"></iframe>
		{:else if url && showVideo}
			<video src={url} autoplay muted loop playsinline></video>
		{:else if url}
			<img src={url} alt="" />
		{/if}
	</div>

	<input type="hidden" {name} value={pasted.trim() || path} />

	<div class="actions">
		<label class="file">
			<span class="sr-only">Choose a {noun}</span>
			<input type="file" name="{name}-file" accept={kinds} onchange={choose} />
		</label>
		{#if value}
			<button class="link label" name="remove" value={name} formnovalidate>Remove</button>
		{/if}
		{#if status}<span class="label" role="status">{status}</span>{/if}
		{#if error}<span class="label danger" role="alert">{error}</span>{/if}
	</div>

	{#if link}
		<label class="field">
			<span class="label">Or paste a link (Vimeo/YouTube)</span>
			<input type="url" name="{name}-link" bind:value={pasted} placeholder="https://vimeo.com/…" />
		</label>
	{/if}
</div>

<style>
	.upload {
		display: grid;
		gap: var(--gap);
	}

	.preview {
		position: relative;
		width: min(100%, 420px);
		aspect-ratio: 4 / 3;
		overflow: hidden;
		background: var(--color-surface);
	}

	img,
	video,
	iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
		object-fit: cover;
	}

	.contain {
		background: var(--color-white);
		border: 1px solid var(--color-surface);
	}

	.contain img {
		object-fit: contain;
	}

	/* The native file input shows the chosen file name, also without JavaScript */
	.file input {
		width: auto;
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
