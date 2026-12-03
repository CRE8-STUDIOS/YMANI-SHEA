<script>
	import { enhance } from '$app/forms'
	import Field from '#lib/admin/atoms/Field.svelte'

	/**
	 * The admin login. `form` is the result of a failed attempt (keeps the email).
	 * @type {{ denied: boolean, form?: { email?: string, error?: string } | null }}
	 */
	let { denied, form } = $props()

	let busy = $state(false)
</script>

<main class="login">
	<p class="logo">Nayome Kaia <span class="label">Admin</span></p>

	{#if form?.error}
		<p class="label danger" role="alert">{form.error}</p>
	{:else if denied}
		<p class="label danger" role="alert">No access</p>
	{/if}

	<form
		method="POST"
		action="?/login"
		use:enhance={() => {
			busy = true
			return async ({ update }) => {
				await update()
				busy = false
			}
		}}
	>
		<Field label="Email" name="email" type="email" value={form?.email} required />
		<Field label="Password" name="password" type="password" required />
		<div class="actions">
			<button class="button label" disabled={busy}>Log in</button>
		</div>
	</form>
</main>

<style>
	.login {
		display: grid;
		gap: var(--gap-large);
		max-width: calc(420px + 2 * var(--gutter));
		padding-top: var(--section);
	}

	.logo {
		font-size: var(--text-logo);
		font-weight: 800;
		line-height: 1;
		letter-spacing: -0.035em;
		text-transform: uppercase;
	}

	.logo .label {
		margin-left: 0.6em;
		font-size: var(--text-label);
		font-weight: 400;
		vertical-align: middle;
	}
</style>
