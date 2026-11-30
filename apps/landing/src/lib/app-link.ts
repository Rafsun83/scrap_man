/**
 * Where the "Get the app" button and QR code point. Until the app is on Google Play the section runs in demo
 * mode: it shows the planned listing for the Android package `com.bhangariwala` (apps/mobile/app.json), marks
 * the button and QR code as a demo and does not send visitors to a page that does not exist yet.
 *
 * When the app is published, set the real listing at build time and rebuild:
 *   apps/landing/.env.local       VITE_PLAY_STORE_URL=https://play.google.com/store/apps/details?id=com.bhangariwala
 *   docker-compose.prod.yml       PLAY_STORE_URL=... in .env.prod (passed to the landing image as a build arg)
 */
export const PLANNED_PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.bhangariwala'

export type AppLink = { url: string; demo: boolean }

/** A setting that is an http(s) URL makes the section live; anything else (or nothing) keeps the demo. */
export function parseAppLink(value: string | undefined): AppLink {
  const v = value?.trim()
  if (v && /^https?:\/\/\S+$/i.test(v)) return { url: v, demo: false }
  return { url: PLANNED_PLAY_STORE_URL, demo: true }
}

export const APP_LINK: AppLink = parseAppLink(import.meta.env.VITE_PLAY_STORE_URL)
