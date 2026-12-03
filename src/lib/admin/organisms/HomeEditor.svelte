<script>
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'
	import MediaUpload from '#lib/admin/molecules/MediaUpload.svelte'

	/** The home video: upload a file or paste a link. */
	let { video, url } = $props()
</script>

<h1>Home</h1>

<section>
	<h2>Home video</h2>
	<form method="POST" action="?/video" enctype="multipart/form-data" use:enhance={adminForm()}>
		<MediaUpload name="video" value={video} src={url} folder="home" accept="video" link />
		<div class="actions">
			<button class="button label">Save</button>
		</div>
	</form>
</section>

<style>
	h1 {
		margin-bottom: var(--section);
	}
</style>
