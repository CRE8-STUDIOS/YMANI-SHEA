/**
 * The twins' falling-out: a little hand-drawn cartoon played inside the twin
 * doodle's own viewBox (0 0 60 50). Every frame is a pure function of time.
 *
 * Story: they hold hands → the left one tugs free and runs off to the middle
 * of the page → the right one chases and shoves her → cat fight (dust cloud)
 * → she's knocked onto her back → the other grabs her hand and drags her home
 * → she's pulled back up and they hold hands again.
 *
 * Angles are in degrees: 0 points down, 90 right, -90 left, 180 up.
 */

export const FIGHT_LENGTH = 12.6

// ── maths ───────────────────────────────────────────────────────────────

const rad = (d) => (d * Math.PI) / 180
const deg = (r) => (r * 180) / Math.PI
/** @param {number} a */
const dir = (a) => [Math.sin(rad(a)), Math.cos(rad(a))]
/** @param {number[]} p @param {number[]} v */
const add = (p, v, s = 1) => [p[0] + v[0] * s, p[1] + v[1] * s]
/** @param {number} a @param {number} b @param {number} u */
const lerp = (a, b, u) => a + (b - a) * u
/** Shortest way round between two angles */
const turn = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ u) =>
	a + (((((b - a) % 360) + 540) % 360) - 180) * u
const span = (/** @type {number} */ t, /** @type {number} */ a, /** @type {number} */ b) =>
	Math.min(1, Math.max(0, (t - a) / (b - a)))

/** @type {Record<string, (u: number) => number>} */
const ease = {
	linear: (u) => u,
	in: (u) => u * u,
	out: (u) => 1 - (1 - u) ** 2,
	inOut: (u) => (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2),
	snap: (u) => 1 - (1 - u) ** 4
}

/** Repeatable randomness: same seed, same number */
const rnd = (/** @type {number} */ n) => {
	const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453
	return s - Math.floor(s)
}
const wob = (/** @type {number} */ n) => rnd(n) * 2 - 1

// ── pencil ──────────────────────────────────────────────────────────────

const r2 = (/** @type {number} */ n) => Math.round(n * 100) / 100
const xy = (/** @type {number[]} */ p) => `${r2(p[0])} ${r2(p[1])}`

/** A polyline whose segments bow slightly, like a quick pen stroke */
function sketch(/** @type {number[][]} */ points, /** @type {number} */ seed, amp = 0.35) {
	let d = `M${xy(points[0])}`
	for (let i = 1; i < points.length; i++) {
		const [x0, y0] = points[i - 1]
		const [x1, y1] = points[i]
		const len = Math.hypot(x1 - x0, y1 - y0) || 1
		const k = wob(seed + i * 7.1) * amp * Math.min(1, len / 6)
		const c = [(x0 + x1) / 2 - ((y1 - y0) / len) * k, (y0 + y1) / 2 + ((x1 - x0) / len) * k]
		d += `Q${xy(c)} ${xy(points[i])}`
	}
	return d
}

/** Smooth curve through points (Catmull-Rom) */
function smooth(/** @type {number[][]} */ points) {
	let d = `M${xy(points[0])}`
	for (let i = 0; i < points.length - 1; i++) {
		const p0 = points[i - 1] ?? points[i]
		const p1 = points[i]
		const p2 = points[i + 1]
		const p3 = points[i + 2] ?? p2
		const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
		const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
		d += `C${xy(c1)} ${xy(c2)} ${xy(p2)}`
	}
	return d
}

/** Hand-drawn circle that overshoots where it started, like the doodle's heads */
function ring(
	/** @type {number[]} */ c,
	/** @type {number} */ r,
	/** @type {number} */ seed,
	amp = 0.22
) {
	const start = 180 + wob(seed) * 30
	const points = []
	for (let i = 0; i <= 10; i++)
		points.push(add(c, dir(start + i * 38), r + wob(seed + i * 3.7) * amp))
	return smooth(points)
}

function star(
	/** @type {number[]} */ c,
	/** @type {number} */ r,
	/** @type {number} */ spin,
	/** @type {number} */ seed
) {
	const points = []
	for (let i = 0; i <= 10; i++) points.push(add(c, dir(spin + i * 36), i % 2 ? r * 0.45 : r))
	return sketch(points, seed, 0.08)
}

/** Radiating impact lines */
function burst(
	/** @type {number[]} */ c,
	/** @type {number} */ r0,
	/** @type {number} */ r1,
	/** @type {number} */ count,
	/** @type {number} */ spin,
	/** @type {number} */ seed
) {
	let d = ''
	for (let i = 0; i < count; i++) {
		const a = spin + (i * 360) / count + wob(seed + i) * 10
		d += sketch([add(c, dir(a), r0), add(c, dir(a), r1)], seed + i, 0.15)
	}
	return d
}

/** The comic "angry vein" mark */
function anger(/** @type {number[]} */ c, /** @type {number} */ s) {
	let d = ''
	for (let k = 0; k < 4; k++) {
		const cos = Math.cos((k * Math.PI) / 2)
		const sin = Math.sin((k * Math.PI) / 2)
		const corner = [
			[0.6, 2.3],
			[0.6, 0.6],
			[2.3, 0.6]
		].map(([x, y]) => [c[0] + (x * cos - y * sin) * s, c[1] + (x * sin + y * cos) * s])
		d += smooth(corner)
	}
	return d
}

function heart(/** @type {number[]} */ [x, y], /** @type {number} */ s) {
	return (
		`M${xy([x, y + 1.6 * s])}` +
		`C${xy([x - 3 * s, y - 0.2 * s])} ${xy([x - 1.6 * s, y - 2.6 * s])} ${xy([x, y - s])}` +
		`C${xy([x + 1.6 * s, y - 2.6 * s])} ${xy([x + 3 * s, y - 0.2 * s])} ${xy([x, y + 1.6 * s])}`
	)
}

function drop(/** @type {number[]} */ [x, y]) {
	return `M${xy([x, y - 1.7])}Q${xy([x + 1.3, y + 0.2])} ${xy([x, y + 0.8])}Q${xy([x - 1.3, y + 0.2])} ${xy([x, y - 1.7])}`
}

/** Little spiral: a tuft of pulled-out hair, or a scribble inside the cloud */
function curl(/** @type {number[]} */ c, /** @type {number} */ size, /** @type {number} */ spin) {
	const points = []
	for (let i = 0; i <= 6; i++) points.push(add(c, dir(spin + i * 75), size * (0.15 + i * 0.14)))
	return smooth(points)
}

/** Bumpy cartoon fight cloud */
function cloud(
	/** @type {number[]} */ c,
	/** @type {number} */ r,
	/** @type {number} */ seed,
	spin = 0
) {
	const n = 11
	const step = 360 / n
	const angles = Array.from({ length: n }, (_, i) => spin + i * step + wob(seed + i) * 8)
	const points = angles.map((a, i) => add(c, dir(a), r * (1 + 0.07 * wob(seed + i * 2.3))))
	let d = `M${xy(points[0])}`
	for (let i = 0; i < n; i++) {
		const next = (i + 1) % n
		const control = add(c, dir(angles[i] + step / 2), r * 1.32)
		d += `Q${xy(control)} ${xy(points[next])}`
	}
	return d
}

// ── stick figures ───────────────────────────────────────────────────────

const TORSO = 11.5 // hip → shoulder
const NECK = 17.4 // hip → top of the body line
const HEAD = 5.8 // neck → head centre
const HEAD_R = 5.3
/** Limb lengths while moving; at rest each limb keeps its hand-drawn length */
const MOVE = { arm: 12.5, leg: 15 }
const A_LIMBS = { arms: [11.09, 15.56], legs: [15.23, 15.44] }
const B_LIMBS = { arms: [15.66, 11.15], legs: [15.35, 15.27] }

/**
 * @typedef {{ x: number, y: number, lean: number, tilt: number, arms: number[][], legs: number[][], relax: number, stretch: number[] }} Pose
 * x/y: hip. lean: torso angle (positive leans right). tilt: head on top of that.
 * arms/legs: [upper, lower] absolute angles. relax: 0 action lengths → 1 doodle lengths.
 * @param {Partial<Pose>} o
 * @returns {Pose}
 */
const pose = (o) => ({
	x: 0,
	y: 32,
	lean: 0,
	tilt: 0,
	arms: [
		[-14, -8],
		[14, 8]
	],
	legs: [
		[-11, -11],
		[11, 11]
	],
	relax: 0,
	stretch: [1, 1],
	...o
})

// Exactly the drawn doodle: limbs straight, hands meeting at 30, 25
const REST_A = pose({
	x: 15,
	arms: [
		[-50.9, -50.9],
		[73.2, 73.2]
	],
	legs: [
		[-23.2, -23.2],
		[24.9, 24.9]
	],
	relax: 1
})
const REST_B = pose({
	x: 45.05,
	arms: [
		[-73.3, -73.3],
		[50.5, 50.5]
	],
	legs: [
		[-24.2, -24.2],
		[23.5, 23.5]
	],
	relax: 1
})

const pair = (/** @type {number[]} */ a, /** @type {number[]} */ b, /** @type {number} */ u) => [
	lerp(a[0], b[0], u),
	lerp(a[1], b[1], u)
]

/** @param {Pose} p @param {Pose} q @param {number} u @returns {Pose} */
function mix(p, q, u) {
	return {
		x: lerp(p.x, q.x, u),
		y: lerp(p.y, q.y, u),
		lean: lerp(p.lean, q.lean, u),
		tilt: lerp(p.tilt, q.tilt, u),
		relax: lerp(p.relax, q.relax, u),
		arms: p.arms.map((a, i) => pair(a, q.arms[i], u)),
		legs: p.legs.map((a, i) => pair(a, q.legs[i], u)),
		stretch: pair(p.stretch, q.stretch, u)
	}
}

/**
 * Keyframes: [time, pose or (t) => pose, easing into the next key]
 * @param {[number, Pose | ((t: number) => Pose), string?][]} keys
 */
function track(keys) {
	const at = (/** @type {typeof keys[number]} */ k, /** @type {number} */ t) =>
		typeof k[1] === 'function' ? k[1](t) : k[1]
	return (/** @type {number} */ t) => {
		let i = 0
		while (i < keys.length - 1 && keys[i + 1][0] <= t) i++
		if (i === keys.length - 1) return at(keys[i], t)
		const name = keys[i][2] ?? 'inOut'
		return mix(at(keys[i], t), at(keys[i + 1], t), ease[name](span(t, keys[i][0], keys[i + 1][0])))
	}
}

/** Joint positions for a pose */
function rig(/** @type {Pose} */ p, /** @type {typeof A_LIMBS} */ limbs) {
	const hip = [p.x, p.y]
	const up = dir(180 - p.lean)
	const shoulder = add(hip, up, TORSO)
	const neck = add(hip, up, NECK)
	const head = add(neck, dir(180 - p.lean - p.tilt), HEAD)
	const limb = (
		/** @type {number[]} */ root,
		/** @type {number[]} */ [a1, a2],
		/** @type {number} */ rest,
		/** @type {number} */ move,
		/** @type {number} */ s
	) => {
		const half = (lerp(move, rest, p.relax) / 2) * s
		const joint = add(root, dir(a1), half)
		return [root, joint, add(joint, dir(a2), half)]
	}
	return {
		hip,
		shoulder,
		neck,
		head,
		arms: p.arms.map((a, i) => limb(shoulder, a, limbs.arms[i], MOVE.arm, p.stretch[i])),
		legs: p.legs.map((a, i) => limb(hip, a, limbs.legs[i], MOVE.leg, 1))
	}
}

/** Bend (or stretch, cartoon-style) an arm so its hand lands on a target */
function reach(
	/** @type {Pose} */ p,
	/** @type {typeof A_LIMBS} */ limbs,
	/** @type {number} */ i,
	/** @type {number[]} */ target,
	/** @type {number} */ weight
) {
	if (weight <= 0) return p
	const { shoulder } = rig(p, limbs)
	const half = lerp(MOVE.arm, limbs.arms[i], p.relax) / 2
	const dx = target[0] - shoulder[0]
	const dy = target[1] - shoulder[1]
	const d = Math.hypot(dx, dy)
	const base = deg(Math.atan2(dx, dy))
	let upper = base
	let lower = base
	let stretch = 1
	if (d >= 2 * half) stretch = Math.min(d / (2 * half), 1.6)
	else {
		// Elbow drops below the line between shoulder and hand
		const bend = deg(Math.acos(d / (2 * half))) * (base >= 0 ? -1 : 1)
		upper = base + bend
		lower = base - bend
	}
	const arms = p.arms.map((a) => [...a])
	arms[i] = [turn(p.arms[i][0], upper, weight), turn(p.arms[i][1], lower, weight)]
	const s = [...p.stretch]
	s[i] = lerp(p.stretch[i], stretch, weight)
	return { ...p, arms, stretch: s }
}

/** Running cycle; f is the facing direction (-1 left, 1 right) */
function run(/** @type {number} */ f, /** @type {number} */ x, /** @type {number} */ cycles) {
	const s = Math.sin(cycles * Math.PI * 2)
	const leg = (/** @type {number} */ k) => {
		const thigh = f * 40 * k * s
		return [thigh, thigh - f * (15 + 65 * Math.max(0, -k * s))]
	}
	const arm = (/** @type {number} */ k) => {
		const upper = -f * 50 * k * s
		return [upper, upper + f * 85]
	}
	return pose({
		x,
		y: 32.5 - 1.6 * Math.abs(s),
		lean: f * 16,
		tilt: f * 6,
		arms: [arm(1), arm(-1)],
		legs: [leg(1), leg(-1)]
	})
}

/** @param {number} f @param {number} x @param {number} cycles @param {Partial<Pose>} [extra] */
function walk(f, x, cycles, extra = {}) {
	const s = Math.sin(cycles * Math.PI * 2)
	const leg = (/** @type {number} */ k) => {
		const thigh = f * 24 * k * s
		return [thigh, thigh - f * (6 + 30 * Math.max(0, -k * s))]
	}
	const arm = (/** @type {number} */ k) => {
		const upper = -f * 26 * k * s
		return [upper, upper + f * 25]
	}
	return pose({
		x,
		y: 32.3 - 0.7 * Math.abs(s),
		lean: f * 6,
		arms: [arm(1), arm(-1)],
		legs: [leg(1), leg(-1)],
		...extra
	})
}

/** @param {ReturnType<typeof rig>} g @param {number} seed @param {(d: string) => void} draw */
function drawFigure(g, seed, draw) {
	draw(ring(g.head, HEAD_R, seed))
	draw(sketch([g.neck, g.hip], seed + 1))
	g.arms.forEach((a, i) => draw(sketch(a, seed + 2 + i)))
	g.legs.forEach((l, i) => draw(sketch(l, seed + 4 + i)))
}

/** Small dust puff that swells and fades */
function puff(
	/** @type {(d: string, o?: number, w?: number) => void} */ draw,
	/** @type {number[]} */ [x, y],
	/** @type {number} */ age,
	/** @type {number} */ life,
	/** @type {number} */ seed
) {
	if (age < 0 || age > life) return
	const u = age / life
	for (let k = 0; k < 3; k++) {
		const p = [x + (k - 1) * (1.6 + u * 2.4), y - (k === 1 ? 1.2 + u * 1.5 : 0.3 + u * 0.8)]
		draw(ring(p, 0.7 + u * 1.5, seed + k, 0.1), 1 - u, 1.1)
	}
}

// ── the scene ───────────────────────────────────────────────────────────

/**
 * @param {number} M where the runaway stops (the middle of the page), in doodle units
 * @returns {(t: number) => { paths: { d: string, o?: number, w?: number }[], texts: { x: number, y: number, s: string, size: number, r: number, o?: number }[] }}
 */
export function createFight(M) {
	const C = M + 10 // where the fight cloud boils
	const xL = M + 26 // where she lands on her back
	const GAP = 27 // dragger ahead of the one being dragged

	const akimbo = [
		[-55, 35],
		[55, -35]
	]
	const holdA = REST_A.arms[1]
	const holdB = REST_B.arms[0]

	/** On her back, head to the right, one arm flopped up over her head */
	const lying = (/** @type {number} */ x, /** @type {Partial<Pose>} */ o = {}) =>
		pose({
			x,
			y: 41,
			lean: 90,
			tilt: 8,
			arms: [
				[80, 95],
				[150, 128]
			],
			legs: [
				[-120, -70],
				[-95, -85]
			],
			...o
		})

	const runA = (/** @type {number} */ t) =>
		run(-1, lerp(2, M, ease.inOut(span(t, 2.15, 3.3))), t * 3.6)
	const runB = (/** @type {number} */ t) =>
		run(-1, lerp(36, M + 14, ease.inOut(span(t, 2.55, 3.62))), t * 3.6)

	const dazed = (/** @type {number} */ t) =>
		lying(xL, {
			tilt: 8 + 14 * Math.sin(t * 6),
			legs: [
				[-120 + 4 * Math.sin(t * 3), -70],
				[-95, -85]
			]
		})

	const dragX = (/** @type {number} */ t) => lerp(xL, 10, ease.inOut(span(t, 8.75, 10.7)))
	const drag = (/** @type {number} */ t) => {
		const jig = Math.sin(t * 13)
		return lying(dragX(t), {
			y: 41 - 0.35 * Math.abs(jig),
			tilt: -6 + 5 * jig,
			arms: [
				[-100, -94],
				[128, 128]
			],
			legs: [
				[-104 + 6 * jig, -86],
				[-92, -80 - 5 * jig]
			]
		})
	}

	// Dusting her hands off after winning
	const dust = (/** @type {number} */ t) => {
		const s = Math.sin(t * 28)
		return pose({
			x: M + 2,
			tilt: -12,
			arms: [
				[28, 100 + 28 * s],
				[16, 78 - 28 * s]
			]
		})
	}
	const walkTo = (/** @type {number} */ t) =>
		walk(1, lerp(M + 2, xL + 30, ease.inOut(span(t, 7.62, 8.32))), t * 2.2)
	const dragB = (/** @type {number} */ t) => walk(1, dragX(t) + GAP, t * 2, { lean: 24, tilt: 6 })

	const A = track([
		[0, REST_A],
		[0.45, { ...REST_A, lean: -4, tilt: -20 }], // looks away
		// tug of war
		[
			0.75,
			pose({
				x: 13,
				y: 33,
				lean: -22,
				tilt: -8,
				arms: [[-125, -150], holdA],
				legs: [
					[-40, -40],
					[10, 28]
				],
				relax: 1
			})
		],
		[
			0.95,
			pose({
				x: 11,
				y: 33.5,
				lean: -30,
				tilt: -12,
				arms: [[-140, -170], holdA],
				legs: [
					[-46, -46],
					[8, 30]
				],
				relax: 1
			})
		],
		[
			1.15,
			pose({
				x: 13.5,
				y: 33,
				lean: -16,
				tilt: -4,
				arms: [[-110, -130], holdA],
				legs: [
					[-36, -36],
					[14, 26]
				],
				relax: 1
			})
		],
		[
			1.42,
			pose({
				x: 10,
				y: 34,
				lean: -34,
				tilt: -14,
				arms: [[-150, -175], holdA],
				legs: [
					[-50, -50],
					[6, 32]
				],
				relax: 1
			})
		],
		[
			1.6,
			pose({
				x: 11.5,
				y: 33,
				lean: -22,
				tilt: -8,
				arms: [[-130, -160], holdA],
				legs: [
					[-42, -42],
					[10, 28]
				],
				relax: 1
			})
		],
		// yanks free and stumbles back
		[
			1.7,
			pose({
				x: 8,
				y: 34,
				lean: -38,
				tilt: -14,
				arms: [
					[-150, -175],
					[60, 60]
				],
				legs: [
					[-50, -50],
					[5, 30]
				],
				relax: 0.8
			}),
			'out'
		],
		[
			1.88,
			pose({
				x: 3,
				y: 33.5,
				lean: -26,
				tilt: 12,
				arms: [
					[-95, -125],
					[-150, -175]
				],
				legs: [
					[-32, -18],
					[18, 42]
				],
				relax: 0.4
			})
		],
		[
			2.08,
			pose({
				x: 2,
				y: 35.5,
				lean: -6,
				tilt: 14,
				arms: [
					[35, 70],
					[45, 80]
				],
				legs: [
					[-45, 5],
					[25, 5]
				]
			}),
			'in'
		],
		// runs off to the middle
		[2.15, runA, 'linear'],
		[3.22, runA, 'out'],
		[
			3.32,
			pose({
				x: M,
				y: 34,
				lean: 14,
				tilt: -6,
				arms: [
					[-80, -110],
					[-60, -95]
				],
				legs: [
					[-48, -48],
					[8, 20]
				]
			})
		],
		// turns round, hands on hips, chin up
		[
			3.47,
			pose({
				x: M,
				lean: -5,
				tilt: -14,
				arms: akimbo,
				legs: [
					[-10, -10],
					[15, 15]
				]
			})
		],
		[
			3.57,
			pose({
				x: M,
				y: 31.4,
				lean: -7,
				tilt: -20,
				arms: akimbo,
				legs: [
					[-10, -10],
					[15, 15]
				]
			})
		],
		[
			3.66,
			pose({
				x: M,
				lean: -4,
				tilt: -14,
				arms: akimbo,
				legs: [
					[-10, -10],
					[15, 15]
				]
			}),
			'snap'
		],
		// shoved
		[
			3.72,
			pose({
				x: M - 3,
				y: 32.5,
				lean: -22,
				tilt: 10,
				arms: [
					[120, 150],
					[100, 130]
				],
				legs: [
					[-25, -15],
					[15, 25]
				]
			}),
			'out'
		],
		[
			3.98,
			pose({
				x: M - 12,
				y: 33.5,
				lean: -26,
				tilt: 12,
				arms: [
					[120, 150],
					[100, 130]
				],
				legs: [
					[-40, -28],
					[18, 36]
				]
			})
		],
		// charges back in
		[
			4.08,
			pose({
				x: M - 11,
				y: 35,
				lean: 10,
				tilt: -8,
				arms: [
					[60, 120],
					[40, 100]
				],
				legs: [
					[-28, -45],
					[38, -8]
				]
			}),
			'in'
		],
		[
			4.27,
			pose({
				x: M + 4,
				y: 33,
				lean: 30,
				tilt: -5,
				arms: [
					[100, 90],
					[80, 70]
				],
				legs: [
					[-45, -15],
					[40, 20]
				]
			})
		],
		// …cloud… then knocked flying backwards onto her back, arms flailing
		[
			6.5,
			pose({
				x: C,
				y: 31,
				lean: 12,
				tilt: 20,
				arms: [
					[-150, -170],
					[150, 175]
				],
				legs: [
					[-30, -10],
					[20, 40]
				]
			}),
			'linear'
		],
		[
			6.66,
			pose({
				x: (C + xL) / 2,
				y: 27,
				lean: 55,
				tilt: 25,
				arms: [
					[-175, -205],
					[175, 210]
				],
				legs: [
					[-70, -50],
					[-30, -10]
				]
			}),
			'in'
		],
		[6.82, lying(xL, { y: 41.6, tilt: 20 }), 'out'],
		[6.93, lying(xL, { y: 39.6, tilt: -4 }), 'in'],
		[7.03, dazed, 'linear'],
		[8.05, dazed],
		// lifts a hand to be helped up…
		[
			8.35,
			lying(xL, {
				arms: [
					[80, 95],
					[132, 132]
				],
				tilt: -6
			})
		],
		[
			8.62,
			lying(xL, {
				y: 40.5,
				arms: [
					[80, 95],
					[126, 126]
				],
				tilt: -10
			})
		],
		// …and gets dragged home instead
		[8.75, drag, 'linear'],
		[10.7, drag],
		// pulled up to sitting, then standing
		[
			10.95,
			pose({
				x: 10.5,
				y: 43,
				lean: 30,
				tilt: -4,
				arms: [
					[30, 30],
					[100, 100]
				],
				legs: [
					[-90, -90],
					[-82, -86]
				]
			})
		],
		[
			11.3,
			pose({
				x: 13,
				y: 36,
				lean: -4,
				arms: [
					[-30, -20],
					[70, 70]
				],
				legs: [
					[-60, 25],
					[-15, 35]
				]
			})
		],
		[11.7, { ...REST_A, y: 32.4, relax: 0.8 }],
		[11.95, REST_A],
		[FIGHT_LENGTH, REST_A]
	])

	const B = track([
		[0, REST_B],
		[0.28, { ...REST_B, y: 31, tilt: 10 }], // happy little bounce, oblivious
		[0.5, { ...REST_B, tilt: 6 }],
		// tug of war
		[
			0.75,
			pose({
				x: 43.5,
				y: 32.5,
				lean: -14,
				tilt: 6,
				arms: [holdB, [70, 100]],
				legs: [
					[-18, -18],
					[30, 30]
				],
				relax: 1
			})
		],
		[
			0.95,
			pose({
				x: 46.5,
				y: 33.5,
				lean: 18,
				tilt: -6,
				arms: [holdB, [40, 20]],
				legs: [
					[-10, -30],
					[36, 36]
				],
				relax: 1
			})
		],
		[
			1.15,
			pose({
				x: 48.5,
				y: 33.5,
				lean: 26,
				tilt: -8,
				arms: [holdB, [30, 10]],
				legs: [
					[-6, -30],
					[40, 40]
				],
				relax: 1
			})
		],
		[
			1.42,
			pose({
				x: 43,
				y: 32.5,
				lean: -12,
				tilt: 4,
				arms: [holdB, [70, 100]],
				legs: [
					[-20, -20],
					[28, 28]
				],
				relax: 1
			})
		],
		[
			1.6,
			pose({
				x: 45,
				y: 33,
				lean: 12,
				tilt: -4,
				arms: [holdB, [40, 20]],
				legs: [
					[-10, -26],
					[34, 34]
				],
				relax: 1
			})
		],
		// lets go by force, stumbles forward
		[
			1.7,
			pose({
				x: 44,
				y: 33,
				lean: -6,
				arms: [
					[-80, -80],
					[60, 80]
				],
				legs: [
					[-14, -14],
					[30, 30]
				],
				relax: 0.8
			}),
			'out'
		],
		[
			1.88,
			pose({
				x: 36,
				y: 34,
				lean: -34,
				tilt: 8,
				arms: [
					[-100, -115],
					[130, 160]
				],
				legs: [
					[-38, -22],
					[26, 50]
				],
				relax: 0.4
			})
		],
		// "!"
		[
			2.08,
			pose({
				x: 35,
				y: 31.5,
				lean: 2,
				tilt: -6,
				arms: [
					[-150, -170],
					[150, 170]
				]
			})
		],
		[
			2.38,
			pose({
				x: 35,
				tilt: -8,
				arms: [
					[-145, -165],
					[145, 165]
				]
			})
		],
		[
			2.48,
			pose({
				x: 36,
				y: 35.5,
				lean: -8,
				tilt: 10,
				arms: [
					[35, 70],
					[45, 80]
				],
				legs: [
					[-45, 5],
					[25, 5]
				]
			}),
			'in'
		],
		// gives chase
		[2.55, runB, 'linear'],
		[3.56, runB, 'out'],
		// two-handed shove
		[
			3.64,
			pose({
				x: M + 14,
				y: 33,
				lean: -26,
				tilt: -4,
				arms: [
					[-95, -95],
					[-80, -80]
				],
				legs: [
					[-42, -30],
					[32, 32]
				]
			}),
			'snap'
		],
		[
			3.72,
			pose({
				x: M + 11,
				y: 33,
				lean: -30,
				tilt: -4,
				arms: [
					[-92, -92],
					[-86, -86]
				],
				legs: [
					[-46, -34],
					[34, 34]
				]
			})
		],
		[3.98, pose({ x: M + 12, lean: -4, tilt: -12, arms: akimbo })],
		[
			4.1,
			pose({
				x: M + 13,
				y: 33.5,
				lean: -12,
				tilt: 4,
				arms: [
					[-70, -120],
					[-50, -110]
				],
				legs: [
					[-35, -35],
					[30, 30]
				]
			})
		],
		[
			4.27,
			pose({
				x: M + 12,
				y: 33.5,
				lean: -16,
				arms: [
					[-70, -120],
					[-50, -110]
				],
				legs: [
					[-35, -35],
					[30, 30]
				]
			})
		],
		// …cloud… she comes out on the left, mid-shove
		[
			6.42,
			pose({
				x: M + 2,
				y: 33,
				lean: 24,
				tilt: 4,
				arms: [
					[95, 95],
					[85, 85]
				],
				legs: [
					[-34, -30],
					[36, 24]
				]
			}),
			'out'
		],
		[
			6.72,
			pose({
				x: M + 2,
				lean: 4,
				tilt: -8,
				arms: [
					[25, 95],
					[15, 75]
				]
			})
		],
		[6.85, dust, 'linear'],
		[7.55, dust],
		// walks over (right over her), bends down and takes her hand
		[7.62, walkTo, 'linear'],
		[8.32, walkTo],
		[
			8.45,
			pose({
				x: xL + 30,
				y: 33,
				lean: -32,
				tilt: -10,
				arms: [
					[-120, -120],
					[60, 90]
				],
				legs: [
					[-22, -8],
					[24, 30]
				]
			})
		],
		[
			8.68,
			pose({
				x: xL + GAP + 1,
				y: 33,
				lean: -10,
				tilt: 4,
				arms: [
					[-120, -120],
					[50, 80]
				],
				legs: [
					[-18, -18],
					[26, 26]
				]
			})
		],
		// drags her home
		[8.75, dragB, 'linear'],
		[10.7, dragB],
		// pulls her up and steps back into place
		[
			10.9,
			pose({
				x: 37,
				y: 33,
				lean: 18,
				tilt: -6,
				arms: [
					[-80, -80],
					[70, 100]
				],
				legs: [
					[-26, -26],
					[34, 34]
				]
			})
		],
		[
			11.35,
			pose({
				x: 41,
				y: 32.5,
				lean: 10,
				tilt: -4,
				arms: [
					[-75, -75],
					[60, 70]
				],
				legs: [
					[-24, -24],
					[28, 28]
				],
				relax: 0.4
			})
		],
		[11.85, REST_B],
		[FIGHT_LENGTH, REST_B]
	])

	// Holding hands: A's hand goes to just below the midpoint of their shoulders,
	// B's hand always meets A's.
	const linkA = (/** @type {number} */ t) => (t < 1.7 ? 1 : ease.inOut(span(t, 11.05, 11.5)))
	const linkB = (/** @type {number} */ t) => (t < 1.7 ? 1 : ease.inOut(span(t, 8.4, 8.6)))

	function figures(/** @type {number} */ t) {
		let a = A(t)
		let b = B(t)
		const wa = linkA(t)
		if (wa > 0) {
			const sa = rig(a, A_LIMBS).shoulder
			const sb = rig(b, B_LIMBS).shoulder
			a = reach(a, A_LIMBS, 1, [(sa[0] + sb[0]) / 2, (sa[1] + sb[1]) / 2 + 4.5], wa)
		}
		const ga = rig(a, A_LIMBS)
		b = reach(b, B_LIMBS, 0, ga.arms[1][2], linkB(t))
		return { ga, gb: rig(b, B_LIMBS) }
	}

	// Fixed spots worked out once
	const release = figures(1.69).ga.arms[1][2]
	const shoved = add(figures(3.68).ga.shoulder, [2, 0])
	const specks = Array.from({ length: 8 }, (_, k) => {
		const born = 6.9 + k * 0.09
		return { born, at: figures(born).gb.arms[k % 2][2] }
	})
	const kicks = [
		[2.12, 2, 46],
		[2.5, 36, 46],
		[3.26, M - 4, 46],
		[3.6, M + 10, 46],
		[6.82, xL, 45],
		[6.82, xL + 12, 45],
		[10.95, 10, 45],
		[11.3, 13, 46]
	]

	return function frame(t) {
		const boil = Math.floor(t * 10) // lines re-wobble 10× a second
		/** @type {{ d: string, o?: number, w?: number }[]} */
		const paths = []
		/** @type {{ x: number, y: number, s: string, size: number, r: number, o?: number }[]} */
		const texts = []
		const draw = (/** @type {string} */ d, o = 1, /** @type {number=} */ w) =>
			paths.push({ d, o: o < 1 ? r2(Math.max(0, o)) : undefined, w })

		const { ga, gb } = figures(t)
		if (!(t > 4.27 && t < 6.5)) {
			drawFigure(ga, boil * 13, draw)
			drawFigure(gb, boil * 13 + 50, draw)
		}

		// straining
		if (t > 0.75 && t < 1.65) {
			const o = 0.55 + 0.45 * Math.sin(t * 30)
			for (let k = 0; k < 3; k++) {
				const a = -160 + k * 26
				draw(sketch([add(ga.head, dir(a), 7), add(ga.head, dir(a), 9.5)], k + boil, 0.1), o, 1.1)
			}
		}
		if (t > 1 && t < 1.45) {
			const u = span(t, 1, 1.45)
			draw(drop([gb.head[0] + 5 + 6 * u, gb.head[1] - 4 - 5 * u + 9 * u * u]), 1 - u * 0.6, 1.1)
		}

		// hands ripped apart
		if (t >= 1.7 && t < 1.92) {
			const u = span(t, 1.7, 1.92)
			draw(burst(release, 1 + 2 * u, 2.5 + 3.5 * u, 7, 0, 3), 1 - u, 1.1)
		}

		// "!"
		if (t > 1.92 && t < 2.5) {
			const s = ease.snap(span(t, 1.92, 2.02))
			const [x, y] = [gb.head[0] + 1, gb.head[1] - 8]
			draw(
				sketch(
					[
						[x, y - 5.5 * s],
						[x, y - 1.6]
					],
					boil,
					0.2
				)
			)
			draw(ring([x, y], 0.5, boil, 0.05))
		}

		// fuming
		if ((t > 2 && t < 2.4) || (t > 3.98 && t < 4.27)) {
			draw(anger([ga.head[0] - 5, ga.head[1] - 6], 0.9 * (1 + 0.15 * Math.sin(t * 30))), 1, 1.1)
		}

		// speed lines
		/** @param {ReturnType<typeof rig>} g */
		const speed = (g, /** @type {number} */ seed) => {
			for (let k = 0; k < 3; k++) {
				const y = g.hip[1] - 9 + k * 5
				const x0 = g.hip[0] + 6 + k
				draw(
					sketch(
						[
							[x0, y],
							[x0 + 6 + 4 * rnd(seed + k + boil), y]
						],
						seed + k,
						0.1
					),
					0.55,
					1.1
				)
			}
		}
		if (t > 2.25 && t < 3.22) speed(ga, 10)
		if (t > 2.62 && t < 3.56) speed(gb, 20)

		// dust kicked up
		kicks.forEach(([at, x, y], i) => puff(draw, [x, y], t - at, 0.45, i * 9))
		for (let at = 8.8; at < 10.65; at += 0.2)
			puff(draw, [dragX(at) - 4, 45.5], t - at, 0.5, at * 10)

		// the shove lands
		if (t > 3.66 && t < 3.86) {
			const u = span(t, 3.66, 3.86)
			draw(burst(shoved, 1.5 + 2 * u, 4 + 4 * u, 8, 20, 9), 1 - u, 1.1)
		}

		// cat fight
		if (t > 4.22 && t < 6.62) {
			const grow = ease.snap(span(t, 4.22, 4.34))
			const gone = span(t, 6.45, 6.62)
			const c = [C + 2.2 * Math.sin(t * 31) + 3 * Math.sin(t * 4.3), 29 + 1.6 * Math.sin(t * 27)]
			const R = (15 * (0.35 + 0.65 * grow) + 1.2 * Math.sin(t * 23)) * (1 + 0.35 * gone)
			draw(cloud(c, R, boil), 1 - gone)
			draw(cloud(c, R * 0.86, boil + 77, 16), 0.45 * (1 - gone), 1.1)

			if (gone === 0) {
				draw(curl(add(c, dir(boil * 47), R * 0.3), R * 0.35, boil * 90), 0.5, 1.1)
				draw(curl(add(c, dir(boil * 47 + 160), R * 0.35), R * 0.3, boil * 70), 0.5, 1.1)

				// arms, legs and the odd head sticking out
				for (let k = 0; k < 6; k++) {
					const step = Math.floor(t / (0.11 + k * 0.015))
					const seed = k * 101 + step * 7.3
					if (rnd(seed + 0.5) < 0.2) continue
					const a = rnd(seed) * 360
					const type = rnd(seed + 1)
					const side = wob(seed + 2) > 0 ? 1 : -1
					const base = add(c, dir(a), R * 0.9)
					if (type < 0.45) {
						const elbow = add(base, dir(a + side * 25), 5)
						const hand = add(elbow, dir(a - side * 30), 4.5)
						draw(sketch([base, elbow, hand], seed))
						draw(ring(hand, 0.9, seed, 0.05), 1, 1.2)
					} else if (type < 0.85) {
						const knee = add(base, dir(a - side * 15), 6)
						const foot = add(knee, dir(a + side * 35), 5.5)
						draw(sketch([base, knee, foot, add(foot, dir(a + side * 120), 2)], seed))
					} else {
						draw(ring(add(c, dir(a), R * 0.95 + 2.5), 4.2, seed))
					}
				}

				// stars
				const starStep = Math.floor(t / 0.16)
				for (let j = 0; j < 2; j++) {
					const seed = starStep * 3 + j * 50
					const at = add(c, dir(rnd(seed) * 360), R * (0.75 + 0.5 * rnd(seed + 1)))
					draw(star(at, 1.6 + rnd(seed + 2), rnd(seed + 3) * 72, seed), 1, 1.1)
				}

				// cartoon swearing
				const swearStep = Math.floor(t / 0.22)
				const pop = ease.snap(Math.min(1, (t - swearStep * 0.22) / 0.06))
				for (let j = 0; j < 2; j++) {
					const seed = swearStep * 5 + j * 31
					const [x, y] = add(c, dir(120 + rnd(seed) * 120), R + 3 + rnd(seed + 1) * 3)
					texts.push({
						x: r2(x),
						y: r2(y),
						s: '#@%$!*&?'[Math.floor(rnd(seed + 2) * 8)],
						size: r2((6 + 2 * rnd(seed + 3)) * pop),
						r: r2(wob(seed + 4) * 20)
					})
				}

				// tufts of hair flying out
				const hairStep = Math.floor(t / 0.27)
				for (let i = hairStep - 2; i <= hairStep; i++) {
					const age = t - i * 0.27
					if (i * 0.27 < 4.3 || age > 0.6) continue
					const a = 100 + rnd(i) * 160
					draw(curl(add(c, dir(a), R * 0.6 + age * 22), 2.4, a * 3 + age * 400), 1 - age / 0.6, 1)
				}

				// claw marks
				const clawStep = Math.floor(t / 0.35)
				if (t - clawStep * 0.35 < 0.18) {
					const [x, y] = add(c, dir(rnd(clawStep) * 360), R * 0.5 * rnd(clawStep + 1))
					for (let m = 0; m < 3; m++) {
						const ox = x + m * 1.5 - 1.5
						draw(
							sketch(
								[
									[ox - 1.5, y + 2.5],
									[ox + 1.5, y - 2.5]
								],
								clawStep + m,
								0.1
							),
							1,
							1.1
						)
					}
				}

				// dust underneath
				const dustStep = Math.floor(t / 0.12)
				for (let i = dustStep - 2; i <= dustStep; i++) {
					if (i * 0.12 < 4.25) continue
					puff(draw, [C + wob(i) * 14, 45.5], t - i * 0.12, 0.36, i)
				}
			} else {
				draw(burst(c, R + 1 + 6 * gone, R + 4 + 10 * gone, 12, 0, 5), 1 - gone, 1.1) // poof
			}
		}

		// seeing stars
		if (t > 6.95 && t < 8.5) {
			const o = span(t, 6.95, 7.1) * (1 - span(t, 8.3, 8.5))
			for (let k = 0; k < 3; k++) {
				const a = rad(t * 300 + k * 120)
				const at = [ga.head[0] + 6.5 * Math.sin(a), ga.head[1] - 7 + 1.8 * Math.cos(a)]
				draw(star(at, 1.3, t * 200, k), o, 1)
			}
		}

		// dust falling off her hands
		for (const { born, at } of specks) {
			const age = t - born
			if (age < 0 || age > 0.45) continue
			draw(ring([at[0] + wob(born) * 1.5, at[1] + age * 16], 0.3, born, 0), 1 - age / 0.45, 1)
		}

		// grabs her hand
		if (t > 8.58 && t < 8.75) {
			const u = span(t, 8.58, 8.75)
			draw(burst(ga.arms[1][2], 1 + 2 * u, 2.5 + 2.5 * u, 5, 15, 4), 1 - u, 1)
		}

		// friends again
		if (t > 11.9) {
			const u = span(t, 11.9, FIGHT_LENGTH)
			draw(
				heart([30, 19 - 5 * u], 0.9 * ease.snap(Math.min(1, u * 4))),
				1 - span(t, 12.25, FIGHT_LENGTH),
				1.2
			)
		}

		return { paths, texts }
	}
}
