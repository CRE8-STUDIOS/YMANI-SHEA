import { defineParams } from '@sveltejs/kit/params'

export const params = defineParams({
	/** The two admin sections that share one set of routes */
	section: (param) => (param === 'portfolio' || param === 'work' ? param : undefined)
})
