import { createServerClient } from '@supabase/ssr'
import { SUPABASE_URL, SUPABASE_KEY } from '$app/env/private'

/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	event.locals.supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
		cookies: {
			getAll: () => event.cookies.getAll(),
			setAll: (cookies) => {
				try {
					cookies.forEach(({ name, value, options }) =>
						event.cookies.set(name, value, { ...options, path: '/' })
					)
				} catch {
					// A session refresh that finishes after the response was sent: the next
					// request stores it. Uncaught, this error would crash the server.
				}
			}
		}
	})

	event.locals.getUser = async () => {
		const { data } = await event.locals.supabase.auth.getUser()
		return data.user
	}

	return resolve(event, {
		filterSerializedResponseHeaders: (name) =>
			name === 'content-range' || name === 'x-supabase-api-version'
	})
}
