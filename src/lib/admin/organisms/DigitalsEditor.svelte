<script>
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'
	import Field from '#lib/admin/atoms/Field.svelte'
	import MediaUpload from '#lib/admin/molecules/MediaUpload.svelte'
	import MultiUpload from '#lib/admin/molecules/MultiUpload.svelte'
	import MeasurementRow from '#lib/admin/molecules/MeasurementRow.svelte'
	import MediaCard from '#lib/admin/molecules/MediaCard.svelte'

	/** Portrait, intro, socials, measurements, digitals photos and the introduction video. */
	let { profile, measurements, max, digitals } = $props()
</script>

<h1>Digitals</h1>

<section>
	<h2>Portrait</h2>
	<form method="POST" action="?/portrait" enctype="multipart/form-data" use:enhance={adminForm()}>
		<MediaUpload
			name="portrait"
			value={profile.portrait_path}
			src={profile.portrait}
			folder="digitals"
		/>
		<div class="actions"><button class="button label">Save</button></div>
	</form>
</section>

<section>
	<h2>Intro text</h2>
	<form method="POST" action="?/intro" use:enhance={adminForm()}>
		<div>
			<Field label="Intro" name="intro" type="textarea" value={profile.intro} />
			<p class="label hint">An empty line = new paragraph</p>
		</div>
		<div class="actions"><button class="button label">Save</button></div>
	</form>
</section>

<section>
	<h2>Socials</h2>
	<form method="POST" action="?/socials" use:enhance={adminForm()}>
		<Field label="Instagram URL" name="instagram_url" type="url" value={profile.instagram_url} />
		<Field label="TikTok URL" name="tiktok_url" type="url" value={profile.tiktok_url} />
		<div class="actions"><button class="button label">Save</button></div>
	</form>
</section>

<section>
	<h2>Measurements</h2>
	{#each measurements as row, index (row.id)}
		<MeasurementRow {row} first={index === 0} last={index === measurements.length - 1} />
	{/each}
	<MeasurementRow />
</section>

<section>
	<h2>Digitals photos</h2>
	<p class="label hint">Max {max} photos, shown 2×2 on the site</p>
	<div class="photos">
		{#each digitals as photo, index (photo.id)}
			<MediaCard
				item={photo}
				prefix="photo"
				{index}
				first={index === 0}
				count={digitals.length}
				last={index === digitals.length - 1}
			/>
		{/each}
	</div>
	{#if digitals.length < max}
		<MultiUpload action="?/photosAdd" folder="digitals" limit={max - digitals.length} />
	{:else}
		<p class="label hint">{max} of {max} — delete one to add a new photo</p>
	{/if}
</section>

<section>
	<h2>Introduction video</h2>
	<form method="POST" action="?/introVideo" enctype="multipart/form-data" use:enhance={adminForm()}>
		<MediaUpload
			name="video"
			value={profile.intro_video_path}
			src={profile.introVideo}
			folder="digitals"
			accept="video"
			link
		/>
		<div class="actions"><button class="button label">Save</button></div>
	</form>
</section>

<style>
	h1 {
		margin-bottom: var(--section);
	}

	.hint {
		margin-top: var(--gap);
		color: var(--color-muted);
	}

	.photos {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
		gap: var(--gap-large);
		margin-block: var(--gap-large);
	}
</style>
