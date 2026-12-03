<!-- Decorative: the link around it (or the stretched title link) carries the name.
     Same style as BackLink. -->
<span class="label see-more" aria-hidden="true">
	<span class="text">See more</span>
	<span class="circle"><span class="arrow"></span></span>
</span>

<style>
	.see-more {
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

	.arrow::after {
		content: '';
		position: absolute;
		top: 50%;
		right: 0;
		width: 0.4em;
		height: 0.4em;
		border-top: 1px solid currentColor;
		border-right: 1px solid currentColor;
		translate: 0 -50%;
		rotate: 45deg;
	}

	.text {
		padding-bottom: 0.2em;
		background: linear-gradient(currentColor, currentColor) right bottom / 0 1px no-repeat;
		transition: background-size 0.7s var(--ease);
	}

	/* Active when the card or link around it is hovered or focused */
	:global(:is(a:hover, article:hover, a:focus-visible, article:has(a:focus-visible))) .circle {
		border-color: currentColor;
		background-color: currentColor;
	}

	/* Opposite lightness of the text colour: dark on a light circle, light on a dark one */
	:global(:is(a:hover, article:hover, a:focus-visible, article:has(a:focus-visible))) .arrow {
		color: hsl(from currentColor h s calc(100 - l));
	}

	:global(:is(a:hover, article:hover, a:focus-visible, article:has(a:focus-visible))) .text {
		background-position: left bottom;
		background-size: 100% 1px;
	}
</style>
