<script>
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'
	import Field from '#lib/admin/atoms/Field.svelte'
	import MediaUpload from '#lib/admin/molecules/MediaUpload.svelte'
	import MultiUpload from '#lib/admin/molecules/MultiUpload.svelte'
	import MediaCard from '#lib/admin/molecules/MediaCard.svelte'
	import DeleteButton from '#lib/admin/atoms/DeleteButton.svelte'
	import CreditsEditor from '#lib/admin/molecules/CreditsEditor.svelte'
	import RhythmPreview from '#lib/admin/molecules/RhythmPreview.svelte'
	import BackgroundEditor from '#lib/admin/molecules/BackgroundEditor.svelte'
	import { isCommercial } from '#lib/utils/work.js'

	/** @type {{ data: import('../../../routes/admin/(app)/[section=section]/[id]/$types').PageData }} */
	let { data } = $props()

	const project = $derived(data.project)
	const work = $derived(data.section === 'work')
	// Commercials: the video is the hero, no press or hero photo (same fields, other order)
	const commercial = $derived(work && isCommercial(project))
	// Shows: the hero can also be a video (file or Vimeo/YouTube link)
	const show = $derived(work && project.category === 'shows')
	const folder = $derived(`${data.section}/${project.slug}`)

	const categories = $derived([
		{ value: '', label: 'No category' },
		...data.categories.map((category) => ({ value: category.slug, label: category.name }))
	])
	const status = [
		{ value: 'false', label: 'Draft (not on the site)' },
		{ value: 'true', label: 'Published' }
	]
</script>

<p class="top">
	<a class="link label" href="/admin/{data.section}">← All {data.section}</a>
	<span class="label">{project.published ? 'Published' : 'Draft'}</span>
	{#if project.published}
		<a class="link label" href="/{data.section}/{project.slug}" target="_blank" rel="noopener">
			View on site ↗
		</a>
	{/if}
</p>

<h1>{project.title}</h1>

{#snippet video(/** @type {string} */ title)}
	<section>
		<h2>{title}</h2>
		<form method="POST" action="?/video" enctype="multipart/form-data" use:enhance={adminForm()}>
			<MediaUpload
				name="video"
				value={project.video_url}
				src={data.urls.video}
				{folder}
				accept="video"
				link
			/>
			<div class="actions"><button class="button label">Save</button></div>
		</form>
	</section>
{/snippet}

{#if commercial}{@render video('Commercial video')}{/if}

<section>
	<h2>Details</h2>
	<form method="POST" action="?/details" use:enhance={adminForm()}>
		<Field label="Title" name="title" value={project.title} required />
		<Field label="Subtitle" name="subtitle" value={project.subtitle} />
		{#if work}
			<Field label="Designers (second line)" name="designers" value={project.designers} />
		{/if}
		<Field label="Slug (web address)" name="slug" value={project.slug} required />
		<Field
			label="Category"
			name="category"
			type="select"
			options={categories}
			value={project.category ?? ''}
		/>
		<Field
			label="Status"
			name="published"
			type="select"
			options={status}
			value={String(project.published)}
		/>
		<Field
			label={work
				? 'Description (text under the block)'
				: 'Description (heading on the detail page)'}
			name="description"
			type="textarea"
			rows={3}
			value={project.description}
		/>
		<div class="actions"><button class="button label">Save</button></div>
	</form>
</section>

{#if !work}
	<section>
		<h2>Credits</h2>
		<CreditsEditor credits={project.credits ?? []} />
	</section>
{/if}

{#if work}
	<section>
		<h2>{commercial ? 'Hero texts' : 'Hero'}</h2>
		<form method="POST" action="?/hero" enctype="multipart/form-data" use:enhance={adminForm()}>
			{#if commercial}
				<input type="hidden" name="hero" value={project.hero_path ?? ''} />
			{:else}
				<MediaUpload
					name="hero"
					value={project.hero_path}
					src={data.urls.hero}
					{folder}
					accept={show ? 'any' : 'image'}
					link={show}
				/>
				{#if show}
					<p class="label hint">
						A photo or a video: a video plays full screen, muted and looping, with the cover photo
						while it loads
					</p>
				{/if}
			{/if}
			<Field label="Show report link (bottom left)" name="hero_label" value={project.hero_label} />
			<p class="label hint">
				Paste a link: the site shows SHOW REPORT and opens it in a new tab. Plain text is shown as
				it is.
			</p>
			<Field label="Note (bottom right)" name="hero_note" value={project.hero_note} />
			<div class="actions"><button class="button label">Save</button></div>
		</form>
	</section>
{/if}

<section>
	<h2>Cover photo</h2>
	{#if commercial}
		<p class="label hint">Used as the still image before the video loads</p>
	{/if}
	<form method="POST" action="?/cover" enctype="multipart/form-data" use:enhance={adminForm()}>
		<MediaUpload name="cover" value={project.cover_path} src={data.urls.cover} {folder} />
		<div class="actions"><button class="button label">Save</button></div>
	</form>
</section>

{#if !work}
	<section>
		<h2>Cover photo 2 (optional)</h2>
		<p class="label hint">With two cover photos this project takes the full row in the overview</p>
		<form method="POST" action="?/cover2" enctype="multipart/form-data" use:enhance={adminForm()}>
			<MediaUpload name="cover2" value={project.cover2_path} src={data.urls.cover2} {folder} />
			<div class="actions"><button class="button label">Save</button></div>
		</form>
	</section>
{/if}

{#if work && !commercial}
	<section>
		<h2>Press photo (optional)</h2>
		<p class="label hint">Leave empty to show only the cover photo</p>
		<form method="POST" action="?/press" enctype="multipart/form-data" use:enhance={adminForm()}>
			<MediaUpload
				name="press"
				value={project.press_path}
				src={data.urls.press}
				{folder}
				fit="contain"
			/>
			<div class="actions"><button class="button label">Save</button></div>
		</form>
	</section>
{/if}

{#if !commercial}{@render video('Video')}{/if}

<section>
	<h2>{commercial ? 'Behind the scenes' : 'Photos on the detail page'}</h2>
	{#if data.media.length}
		<RhythmPreview media={data.media} />
	{/if}
	<div class="media">
		{#each data.media as item, index (item.id)}
			<MediaCard
				{item}
				prefix="media"
				{index}
				first={index === 0}
				count={data.media.length}
				last={index === data.media.length - 1}
			/>
		{/each}
	</div>
	<MultiUpload
		action="?/mediaAdd"
		{folder}
		accept="image/*,video/*"
		label="Upload photos / videos"
	/>
</section>

<section>
	<h2>Page background</h2>
	<BackgroundEditor saved={project.background ?? null} photo={data.urls.background} {folder} />
</section>

<section>
	<h2>Delete project</h2>
	<p>Deletes this project, its photos and all its files from storage.</p>
	<form method="POST" action="?/delete" use:enhance={adminForm()}>
		<div class="actions"><DeleteButton action="?/delete" label="Delete project" /></div>
	</form>
</section>

<style>
	.top {
		display: flex;
		flex-wrap: wrap;
		gap: var(--gap-large);
		margin-bottom: var(--gap-large);
	}

	h1 {
		margin-bottom: var(--section);
		font-size: var(--text-h2);
	}

	.hint {
		margin-bottom: var(--gap-large);
		color: var(--color-muted);
	}

	.media {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
		gap: var(--gap-large);
		margin-block: var(--gap-large);
	}
</style>
