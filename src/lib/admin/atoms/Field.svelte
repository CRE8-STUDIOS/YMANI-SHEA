<script>
	/**
	 * @type {{
	 * 	label: string,
	 * 	name: string,
	 * 	value?: string | number | null,
	 * 	type?: string,
	 * 	options?: { value: string, label: string }[],
	 * 	rows?: number,
	 * 	required?: boolean
	 * }}
	 */
	let {
		label,
		name,
		value = '',
		type = 'text',
		options = [],
		rows = 6,
		required = false
	} = $props()
</script>

<label class="field">
	<span class="label">{label}</span>
	{#if type === 'textarea'}
		<textarea {name} {rows} {required} value={value ?? ''}></textarea>
	{:else if type === 'select'}
		<select {name} {required}>
			{#each options as option}
				<option value={option.value} selected={option.value === value}>{option.label}</option>
			{/each}
		</select>
	{:else}
		<input {type} {name} value={value ?? ''} {required} />
	{/if}
</label>
