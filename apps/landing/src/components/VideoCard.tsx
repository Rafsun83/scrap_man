import { useState, type ReactNode } from 'react'
import { useT } from '../lib/i18n'
import type { VideoSource } from '../lib/video'
import { Icon } from './Icon'

/**
 * A 16:9 video with a designed cover. Nothing loads until the visitor presses play (no YouTube cookies or video
 * bytes on page load). Without a source the cover says the video is coming soon.
 */
export function VideoCard({ source, title, tone, cover }: {
  source: VideoSource
  /** Names the video for screen readers and the player. */
  title: string
  tone: 'ink' | 'green'
  /** Art drawn on the cover. */
  cover: ReactNode
}) {
  const { t } = useT()
  const [playing, setPlaying] = useState(false)

  if (playing && source) {
    return (
      <div className={`video-card ${tone}`}>
        {source.kind === 'youtube' ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${source.id}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <video src={source.url} title={title} controls autoPlay playsInline />
        )}
      </div>
    )
  }

  return (
    <div className={`video-card ${tone}`}>
      <div className="video-cover" aria-hidden="true">
        {cover}
      </div>
      {source ? (
        <button type="button" className="video-play" onClick={() => setPlaying(true)} aria-label={`${t('videoPlay')}: ${title}`}>
          <span className="video-play-icon">
            <Icon name="play" size={26} />
          </span>
          <span className="video-play-label">{t('videoPlay')}</span>
        </button>
      ) : (
        <p className="video-soon">
          <span className="video-play-icon muted">
            <Icon name="play" size={26} />
          </span>
          <span className="video-play-label">{t('videoSoon')}</span>
        </p>
      )}
    </div>
  )
}
