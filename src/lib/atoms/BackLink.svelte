<script>
	import { afterNavigate } from '$app/navigation'

	/** @type {{ fallback: string }} */
	let { fallback } = $props()

	let cameFromSite = $state(false)

	afterNavigate(({ from }) => {
		cameFromSite = !!from
	})

	/** @param {MouseEvent} event */
	function back(event) {
		if (!cameFromSite) return
		event.preventDefault()
		history.back()
	}
</script>

<a class="label" href={fallback} onclick={back}>
	<span class="circle" aria-hidden="true"><span class="arrow"></span></span>
	<span class="text">Back</span>
</a>

<style>
	a {
		display: inline-flex;
		align-items: center;
		gap: 1em;
		letter-spacing: 0.24em;
	}

	.circle {
		position: relative;
		display: grid;
		place-items: center;
		flex: none;
		width: 3.2em;
		aspect-ratio: 1;
		border: 1px solid hsl(from currentColor h s l / 0.5);
		border-radius: 50%;
		transition:
			border-color var(--fast) var(--ease),
			background-color var(--fast) var(--ease);
	}

	.arrow {
		position: relative;
		width: 1.25em;
		height: 1px;
		background: currentColor;
		transition: color var(--fast) var(--ease);
	}

	.arrow::before {
		content: '';
		position: absolute;
		top: 50%;
		left: 0;
		width: 0.4em;
		height: 0.4em;
		border-bottom: 1px solid currentColor;
		border-left: 1px solid currentColor;
		translate: 0 -50%;
		rotate: 45deg;
	}

	.text {
		padding-bottom: 0.2em;
		background: linear-gradient(currentColor, currentColor) right bottom / 0 1px no-repeat;
		transition: background-size 0.7s var(--ease);
	}

	a:hover .circle,
	a:focus-visible .circle {
		border-color: currentColor;
		background-color: currentColor;
	}

	/* Opposite lightness of the link colour: dark on a light circle, light on a dark one */
	a:hover .arrow,
	a:focus-visible .arrow {
		color: hsl(from currentColor h s calc(100 - l));
	}

	a:hover .text,
	a:focus-visible .text {
		background-position: left bottom;
		background-size: 100% 1px;
	}

	a:focus-visible {
		outline: none;
	}

	a:focus-visible .circle {
		outline: 1px solid currentColor;
		outline-offset: 0.3em;
	}
</style>
