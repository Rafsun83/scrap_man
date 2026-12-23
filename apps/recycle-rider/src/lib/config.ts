/** Site settings read at build time. Empty strings count as unset. */
export interface SiteConfig {
  waitlistUrl: string | null
  contactEmail: string | null
  contactPhone: string | null
  linkedinUrl: string | null
  facebookUrl: string | null
}

function value(raw: string | undefined): string | null {
  const trimmed = raw?.trim()
  return trimmed ? trimmed : null
}

export function readConfig(env: Partial<ImportMetaEnv> = import.meta.env): SiteConfig {
  return {
    waitlistUrl: value(env.VITE_WAITLIST_URL),
    contactEmail: value(env.VITE_CONTACT_EMAIL),
    contactPhone: value(env.VITE_CONTACT_PHONE),
    linkedinUrl: value(env.VITE_LINKEDIN_URL),
    facebookUrl: value(env.VITE_FACEBOOK_URL),
  }
}
