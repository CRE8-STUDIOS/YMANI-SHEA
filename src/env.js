import { defineEnvVars } from '@sveltejs/kit/env'

export const variables = defineEnvVars({
	SUPABASE_URL: { description: 'Supabase project URL' },
	SUPABASE_KEY: { description: 'Supabase publishable key' },
	PUBLIC_SUPABASE_URL: { public: true, description: 'Supabase project URL (browser)' },
	PUBLIC_SUPABASE_KEY: { public: true, description: 'Supabase publishable key (browser)' }
})
