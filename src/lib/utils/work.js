/**
 * Commercials show their video instead of photos: full width in the overview,
 * full screen as the hero of the detail page.
 * @param {{ category?: string | null }} project
 */
export const isCommercial = (project) => project.category === 'commercials'
