import { invalidateAll } from '$app/navigation'

/**
 * The use:enhance callback for every admin form. SvelteKit only reloads page data
 * after a successful action; this also reloads after a failure (e.g. a row was
 * deleted but its file was not), so lists and previews always match the database.
 * The message (SAVED ✓ or the error) comes from the action result and is shown by Flash.
 * @param {boolean} [reset] clear the form afterwards (for "add" forms)
 * @returns {import('$app/forms').SubmitFunction}
 */
export const adminForm =
	(reset = false) =>
	() =>
	async ({ update }) => {
		await update({ reset })
		await invalidateAll()
	}
