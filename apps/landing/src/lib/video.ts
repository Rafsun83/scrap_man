/** Where a landing video comes from: a YouTube link (played from youtube-nocookie.com) or a video file. */
export type VideoSource = { kind: 'youtube'; id: string } | { kind: 'file'; url: string } | null

/**
 * Reads a video setting: a YouTube link (watch, youtu.be, shorts or embed), or a path or URL to a video file
 * such as `/videos/how-it-works.mp4`. Empty means no video yet.
 */
export function parseVideo(value: string | undefined): VideoSource {
  const v = value?.trim()
  if (!v) return null
  const yt = v.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)
  if (yt) return { kind: 'youtube', id: yt[1] }
  return { kind: 'file', url: v }
}

/**
 * The two landing videos. Set them at build time (for example in `apps/landing/.env.local`):
 *   VITE_VIDEO_HOW=https://youtu.be/xxxxxxxxxxx      or  /videos/how-it-works.mp4  (file in apps/landing/public/videos)
 *   VITE_VIDEO_GREEN=https://youtu.be/xxxxxxxxxxx    or  /videos/green-journey.mp4
 * Without a value the card shows its cover with "video coming soon".
 */
export const VIDEOS = {
  // The demo ships with the site (public/videos, made from video-source/); the setting can point elsewhere.
  how: parseVideo(import.meta.env.VITE_VIDEO_HOW ?? '/videos/how-it-works.mp4'),
  green: parseVideo(import.meta.env.VITE_VIDEO_GREEN),
}
