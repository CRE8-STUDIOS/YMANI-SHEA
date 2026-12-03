/** @typedef {{ provider: 'youtube' | 'vimeo', id: string }} VideoLink */

/**
 * Recognises a Vimeo/YouTube link, or returns null for a normal video file.
 * @param {string | null | undefined} src
 * @returns {VideoLink | null}
 */
export function videoLink(src) {
	const youtube = src?.match(
		/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/
	)
	if (youtube) return { provider: 'youtube', id: youtube[1] }

	const vimeo = src?.match(/vimeo\.com\/(?:video\/)?(\d+)/)
	if (vimeo) return { provider: 'vimeo', id: vimeo[1] }

	return null
}

/** Plain embed URL with the provider's controls (admin preview). @param {string | null | undefined} src */
export function embedUrl(src) {
	const link = videoLink(src)
	if (!link) return null
	return link.provider === 'youtube'
		? `https://www.youtube.com/embed/${link.id}`
		: `https://player.vimeo.com/video/${link.id}`
}

/**
 * Player without controls, muted and looping, steered by AutoVideo through postMessage
 * (it does not start by itself: AutoVideo sends play while it is on screen).
 * @param {VideoLink} link
 */
export function playerUrl({ provider, id }) {
	return provider === 'youtube'
		? `https://www.youtube.com/embed/${id}?enablejsapi=1&mute=1&loop=1&playlist=${id}&controls=0&playsinline=1&rel=0&iv_load_policy=3`
		: `https://player.vimeo.com/video/${id}?muted=1&loop=1&controls=0&playsinline=1&autopause=0&dnt=1`
}

export const playerOrigin = /** @param {VideoLink} link */ (link) =>
	link.provider === 'youtube' ? 'https://www.youtube.com' : 'https://player.vimeo.com'

/**
 * The postMessage payloads for a player command.
 * @param {VideoLink} link
 * @param {'play' | 'pause' | 'mute' | 'unmute'} command
 */
export function playerMessages(link, command) {
	if (link.provider === 'youtube') {
		const func = { play: 'playVideo', pause: 'pauseVideo', mute: 'mute', unmute: 'unMute' }[command]
		return [JSON.stringify({ event: 'command', func, args: [] })]
	}
	/** @type {{ method: string, value?: boolean | number }[]} */
	const calls = {
		play: [{ method: 'play' }],
		pause: [{ method: 'pause' }],
		mute: [{ method: 'setMuted', value: true }],
		unmute: [
			{ method: 'setMuted', value: false },
			{ method: 'setVolume', value: 1 }
		]
	}[command]
	return calls.map((call) => JSON.stringify(call))
}

/**
 * True for a video: a Vimeo/YouTube link or a video file path ('…/hero.mp4').
 * @param {string | null | undefined} src
 */
export const isVideo = (src) =>
	!!videoLink(src) || /\.(mp4|webm|mov|m4v|ogv)(\?|$)/i.test(src ?? '')
