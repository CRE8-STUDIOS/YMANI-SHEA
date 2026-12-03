<script module>
	// Only one video has sound at a time: turning one on mutes the previous one
	let muteCurrent = () => {}
</script>

<script>
	import { onMount, untrack } from 'svelte'
	import { videoLink, playerUrl, playerOrigin, playerMessages } from '#lib/utils/video.js'

	/**
	 * The site's only video player, for files and Vimeo/YouTube links. Starts muted
	 * and plays only while on screen, with a SOUND ON/OFF button.
	 * `overlay`: fills its parent, button over the video bottom right in white;
	 * otherwise 16:9 with the button below it.
	 * `autoUnmute` (home): starts with sound when the browser allows it, otherwise the first
	 * click, key or touch turns it on; the SOUND button is larger and stands out.
	 * With reduced motion it waits for PLAY.
	 * @type {{ src: string, title?: string, poster?: string | null, overlay?: boolean, autoUnmute?: boolean }}
	 */
	let { src, title = 'Video', poster, overlay = false, autoUnmute = false } = $props()

	const link = $derived(videoLink(src))

	/** @type {HTMLElement | undefined} */
	let root = $state()
	/** @type {HTMLVideoElement | undefined} */
	let video = $state()
	/** @type {HTMLIFrameElement | undefined} */
	let frame = $state()

	let mounted = $state(false)
	let started = $state(true) // false with reduced motion, until PLAY
	let visible = $state(false)
	let ready = $state(false) // the link player takes commands
	let muted = $state(true)
	let waiting = $state(untrack(() => autoUnmute)) // for the first interaction

	onMount(() => {
		started = !matchMedia('(prefers-reduced-motion: reduce)').matches
		mounted = true
	})

	// Home: try once to start with sound, once the video is on screen (and playing)
	let triedSound = false
	$effect(() => {
		if (!autoUnmute || triedSound || !started || !visible || !video) return
		triedSound = true
		const el = video
		untrack(() => playWithSound(el))
	})

	/**
	 * Browsers only allow sound after an interaction with the site (e.g. arriving by a
	 * click). Chrome pauses instead of rejecting, so check that it still plays.
	 * @param {HTMLVideoElement} el
	 */
	async function playWithSound(el) {
		setMuted(false)
		const playing = await el.play().then(
			() => new Promise((resolve) => setTimeout(() => resolve(!el.paused), 250)),
			() => false
		)
		if (playing) {
			waiting = false
			return
		}
		setMuted(true)
		el.play().catch(() => {})
	}

	/** @param {'play' | 'pause' | 'mute' | 'unmute'} command */
	function send(command) {
		const win = frame?.contentWindow
		if (!link || !win) return
		for (const message of playerMessages(link, command))
			win.postMessage(message, playerOrigin(link))
	}

	/** @param {boolean} value */
	function setMuted(value) {
		if (!value) {
			muteCurrent()
			muteCurrent = () => setMuted(true)
		}
		muted = value
		if (video)
			video.muted = value // directly in the handler, or Safari blocks it
		else send(value ? 'mute' : 'unmute')
	}

	$effect(() => {
		if (!root) return
		const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), {
			threshold: 0.25
		})
		observer.observe(root)
		return () => observer.disconnect()
	})

	/** @param {HTMLVideoElement} el */
	function playFile(el) {
		el.play().catch(() => {
			if (el.muted) return
			setMuted(true) // the browser blocked sound: play muted instead
			el.play().catch(() => {})
		})
	}

	// Plays only on screen
	$effect(() => {
		const play = visible && started
		if (video) play ? playFile(video) : video.pause()
		else if (ready) send(play ? 'play' : 'pause')
	})

	// The link player says it is ready (YouTube after 'listening', Vimeo by itself)
	$effect(() => {
		const win = frame?.contentWindow
		if (!win) return

		/** @param {MessageEvent} event */
		const onMessage = (event) => {
			if (event.source !== win || ready) return
			const data = typeof event.data === 'string' ? event.data : JSON.stringify(event.data)
			if (!/"(onReady|ready)"/.test(data)) return
			ready = true
			if (!muted) send('unmute')
		}

		window.addEventListener('message', onMessage)
		return () => window.removeEventListener('message', onMessage)
	})

	function listen() {
		if (link?.provider === 'youtube')
			frame?.contentWindow?.postMessage('{"event":"listening"}', '*')
	}

	$effect(() => {
		if (!waiting) return

		const events = ['pointerdown', 'keydown', 'touchend']

		/** @param {Event} event */
		const unmute = (event) => {
			if (event.target instanceof Element && event.target.closest('button')) return
			waiting = false
			setMuted(false)
		}

		events.forEach((type) => window.addEventListener(type, unmute))
		return () => events.forEach((type) => window.removeEventListener(type, unmute))
	})

	/**
	 * The video can sit inside a link: a button never opens it.
	 * @param {(event: MouseEvent) => void} action
	 */
	const press = (action) => (/** @type {MouseEvent} */ event) => {
		event.preventDefault()
		event.stopPropagation()
		action(event)
	}

	const toggle = press(() => {
		waiting = false
		setMuted(!muted)
	})

	const start = press(() => (started = true))
</script>

<div class="player" class:overlay bind:this={root}>
	<div class="media">
		{#if link && mounted}
			<iframe
				bind:this={frame}
				src={playerUrl(link)}
				{title}
				allow="autoplay; fullscreen; picture-in-picture"
				onload={listen}
			></iframe>
		{:else if link}
			<!-- Without JavaScript the player can't be steered: link to the video instead -->
			<a class="label fallback" href={src}>Watch the video ↗</a>
		{:else}
			<!-- autoplay: also plays without JavaScript; the script then pauses it off screen -->
			<video
				bind:this={video}
				{src}
				poster={poster ?? undefined}
				autoplay
				muted
				loop
				playsinline
				preload="metadata"
			></video>
		{/if}

		{#if !started}
			<button class="label play" onclick={start}>Play</button>
		{/if}
	</div>

	<!-- Only with JavaScript: without it the button could not do anything -->
	{#if mounted}
		<button class="label sound" class:prominent={autoUnmute} class:on={!muted} onclick={toggle}>
			{#if autoUnmute}
				<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>
			{/if}
			{muted ? 'Sound on' : 'Sound off'}
		</button>
	{/if}
</div>

<style>
	.player {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: var(--gap);
	}

	.media {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		container-type: size;
		background: var(--color-shade);
	}

	video {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* A link player can't crop itself: oversize it to cover the frame */
	iframe {
		position: absolute;
		top: 50%;
		left: 50%;
		width: max(100%, 177.78cqh);
		height: max(100%, 56.25cqw);
		border: 0;
		translate: -50% -50%;
		pointer-events: none;
	}

	.sound {
		color: var(--color-text);
	}

	.fallback {
		position: absolute;
		top: 50%;
		left: 50%;
		translate: -50% -50%;
		color: var(--color-light);
		text-decoration: underline;
	}

	.play {
		position: absolute;
		top: 50%;
		left: 50%;
		translate: -50% -50%;
		padding: var(--gap) var(--gap-large);
		background: var(--color-shade);
		color: var(--color-light);
	}

	.overlay,
	.overlay .media {
		position: absolute;
		inset: 0;
	}

	.overlay .media {
		width: auto;
		aspect-ratio: auto;
	}

	.overlay .sound {
		position: absolute;
		right: var(--gutter);
		bottom: var(--gutter);
		color: var(--color-light);
	}

	/* Home: a pill with sound bars, fading in; it pulses while the music plays */
	.overlay .prominent {
		display: inline-flex;
		align-items: center;
		gap: 0.9em;
		padding: 1em 1.5em;
		border: 1px solid hsl(from var(--color-light) h s l / 0.6);
		border-radius: 999px;
		background: hsl(from var(--color-shade) h s l / 0.25);
		backdrop-filter: blur(10px);
		letter-spacing: 0.24em;
		animation: sound-in 0.9s var(--ease) 0.6s both;
		transition:
			background-color var(--fast) var(--ease),
			color var(--fast) var(--ease);
	}

	.overlay .prominent:hover,
	.overlay .prominent:focus-visible {
		background: var(--color-light);
		color: var(--color-text);
	}

	.prominent.on::after {
		content: '';
		position: absolute;
		inset: -1px;
		border: 1px solid var(--color-light);
		border-radius: inherit;
		animation: pulse 1.8s var(--ease) 1.2s 3 both;
		pointer-events: none;
	}

	.bars {
		display: inline-flex;
		align-items: flex-end;
		gap: 2px;
		height: 0.9em;
	}

	.bars i {
		width: 2px;
		height: 100%;
		background: currentColor;
		transform-origin: bottom;
		transform: scaleY(0.25);
		transition: transform var(--fast) var(--ease);
	}

	.on .bars i {
		animation: bar 0.9s ease-in-out infinite alternate;
	}

	.on .bars i:nth-child(2) {
		animation-delay: -0.3s;
	}

	.on .bars i:nth-child(3) {
		animation-delay: -0.6s;
	}

	@keyframes sound-in {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
	}

	@keyframes pulse {
		from {
			opacity: 0.8;
		}
		to {
			opacity: 0;
			transform: scale(1.25, 1.6);
		}
	}

	@keyframes bar {
		from {
			transform: scaleY(0.3);
		}
		to {
			transform: scaleY(1);
		}
	}
</style>
