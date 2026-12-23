/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Where the waitlist form POSTs `{ contact, area }` as JSON. Unset: the form says sign-ups are not open yet. */
  readonly VITE_WAITLIST_URL?: string
  /** Footer contact details; each is hidden when unset. */
  readonly VITE_CONTACT_EMAIL?: string
  readonly VITE_CONTACT_PHONE?: string
  /** Footer social links; each is hidden when unset. */
  readonly VITE_LINKEDIN_URL?: string
  readonly VITE_FACEBOOK_URL?: string
}
