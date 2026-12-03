/** @type {import('svelte/action').Action<HTMLElement, number | undefined>} */
export function reveal(node, delay = 0) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

	const timing = `var(--slow) var(--ease) ${delay}ms`
	node.style.opacity = '0'
	node.style.transform = 'translateY(36px)'
	node.style.transition = `opacity ${timing}, transform ${timing}`

	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return
			node.style.opacity = ''
			node.style.transform = ''
			observer.disconnect()
		},
		{ threshold: 0.15 }
	)

	observer.observe(node)
	return { destroy: () => observer.disconnect() }
}
