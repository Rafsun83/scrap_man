/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API base URL, e.g. https://api.example/api/v1. Defaults to the same origin's /api/v1. */
  readonly VITE_API_URL?: string
  /** "How it works" demo video: a YouTube link or a video file path/URL. See src/lib/video.ts. */
  readonly VITE_VIDEO_HOW?: string
  /** Environment video: a YouTube link or a video file path/URL. */
  readonly VITE_VIDEO_GREEN?: string
  /** Google Play listing of the app. Unset: the "Get the app" section is a demo. See src/lib/app-link.ts. */
  readonly VITE_PLAY_STORE_URL?: string
}
