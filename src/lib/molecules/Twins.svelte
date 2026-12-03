<script>
	import { onDestroy } from 'svelte'
	import { createFight, FIGHT_LENGTH } from '#lib/utils/twin-fight.js'

	// Two stick figures holding hands, drawn stroke by stroke
	const strokes = [
		// left: head, body, arms, legs
		'M15 3.5C11 3.5 9.5 6.5 9.6 9C9.8 12.5 12.5 14.5 15.4 14.2C18.6 13.9 20.5 11.2 20.2 8.4C19.9 5.4 17.6 3.4 15 3.6',
		'M15.2 14.6C15 20 15.4 26 15 32',
		'M15.1 20.5C12 22.5 9 25 6.5 27.5',
		'M15.1 20.5C20 21.8 25 23.5 30 25',
		'M15 32C13 36.5 11 41 9 46',
		'M15 32C17 36.5 19.4 41.5 21.5 46',
		// right
		'M45 3.5C41 3.6 39.4 6.4 39.6 9.2C39.9 12.6 42.6 14.4 45.3 14.2C48.4 14 50.5 11.4 50.3 8.5C50 5.6 47.8 3.4 45 3.7',
		'M45 14.6C45.3 20 44.8 26 45.1 32',
		'M45 20.5C40 21.8 35 23.4 30 25',
		'M45 20.5C48 22.6 51 25 53.6 27.6',
		'M45.1 32C43 36.6 41 41.4 38.8 46',
		'M45.1 32C47.2 36.4 49.2 41 51.2 46'
	]

	const FPS = 24 // drawn "on ones" like hand animation, not at screen refresh

	/** @type {SVGSVGElement} */
	let svg
	/** @type {ReturnType<ReturnType<typeof createFight>> | null} */
	let frame = $state(null)
	let raf = 0

	/** The middle of the screen in the doodle's own (rotated, scaled) units */
	function middle() {
		const ctm = svg.getScreenCTM()
		if (!ctm) return -60
		const box = svg.getBoundingClientRect()
		const point = new DOMPoint(innerWidth / 2, box.top + box.height / 2).matrixTransform(
			ctm.inverse()
		)
		return Math.max(-600, Math.min(-40, point.x - 12))
	}

	function play() {
		const scene = createFight(middle())
		const start = performance.now()
		let last = -1
		/** @param {number} now */
		const tick = (now) => {
			const t = (now - start) / 1000
			if (t >= FIGHT_LENGTH) {
				frame = null
				raf = 0
				return
			}
			const index = Math.floor(t * FPS)
			if (index !== last) {
				last = index
				frame = scene(index / FPS)
			}
			raf = requestAnimationFrame(tick)
		}
		raf = requestAnimationFrame(tick)
	}

	// Easter egg: press 2 and they have a falling-out
	/** @param {KeyboardEvent} event */
	function onkeydown(event) {
		if (raf || event.key !== '2' || event.repeat) return
		if (event.metaKey || event.ctrlKey || event.altKey) return
		const target = /** @type {HTMLElement} */ (event.target)
		if (target?.closest?.('input, textarea, select, [contenteditable]')) return
		play()
	}

	// Stop the cartoon if the page changes mid-fight (onDestroy also runs on the server)
	onDestroy(() => raf && cancelAnimationFrame(raf))
</script>

<svelte:window {onkeydown} />

<svg bind:this={svg} class="twins" class:playing={frame} viewBox="0 0 60 50" aria-hidden="true">
	<g class="still">
		{#each strokes as d, index}
			<path {d} pathLength="1" style:--i={index} />
		{/each}
	</g>
	{#if frame}
		<g class="scene">
			{#each frame.paths as path}
				<path d={path.d} opacity={path.o} stroke-width={path.w} />
			{/each}
			{#each frame.texts as text}
				<text
					x={text.x}
					y={text.y}
					font-size={text.size}
					opacity={text.o}
					transform="rotate({text.r} {text.x} {text.y})">{text.s}</text
				>
			{/each}
		</g>
	{/if}
</svg>

<style>
	.twins {
		display: inline-block;
		width: 1.15em;
		height: auto;
		max-width: none;
		margin-left: 0.2em;
		vertical-align: -0.25em;
		overflow: visible;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* Hidden until its turn, or the round line cap shows as a dot */
	.still path {
		opacity: 0;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		animation: doodle 0.28s ease-out calc(1.45s + var(--i) * 0.16s) forwards;
	}

	/* The cartoon takes over from the still drawing while it plays */
	.playing .still {
		visibility: hidden;
	}

	.scene text {
		fill: currentColor;
		stroke: none;
		text-anchor: middle;
	}

	@keyframes doodle {
		from {
			opacity: 1;
		}
		to {
			opacity: 1;
			stroke-dashoffset: 0;
		}
	}
</style>
