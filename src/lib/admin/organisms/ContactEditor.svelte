<script>
	import { enhance } from '$app/forms'
	import { adminForm } from '#lib/admin/enhance.js'
	import Field from '#lib/admin/atoms/Field.svelte'
	import AgencyForm from '#lib/admin/molecules/AgencyForm.svelte'

	/** Contact text, my email and the agencies. */
	let { contactText, contactEmail, agencies } = $props()
</script>

<h1>Contact</h1>

<section>
	<h2>Contact text</h2>
	<form method="POST" action="?/text" use:enhance={adminForm()}>
		<Field label="Text" name="contact_text" type="textarea" value={contactText} />
		<Field label="My email" name="contact_email" type="email" value={contactEmail} />
		<div class="actions">
			<button class="button label">Save</button>
		</div>
	</form>
</section>

<section>
	<h2>Agencies</h2>
	{#each agencies as agency (agency.id)}
		<AgencyForm {agency} />
	{/each}
	<AgencyForm />
</section>

<style>
	h1 {
		margin-bottom: var(--section);
	}
</style>
