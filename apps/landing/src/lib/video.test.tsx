import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LangProvider } from '../components/LangProvider'
import { VideoCard } from '../components/VideoCard'
import { parseVideo, type VideoSource } from './video'

describe('parseVideo', () => {
  it('reads YouTube links in their common shapes', () => {
    for (const url of [
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtube.com/watch?feature=share&v=dQw4w9WgXcQ',
      'https://youtu.be/dQw4w9WgXcQ?t=10',
      'https://www.youtube.com/shorts/dQw4w9WgXcQ',
      'https://www.youtube.com/embed/dQw4w9WgXcQ',
    ]) {
      expect(parseVideo(url)).toEqual({ kind: 'youtube', id: 'dQw4w9WgXcQ' })
    }
  })

  it('treats anything else as a video file, and empty as no video', () => {
    expect(parseVideo('/videos/how-it-works.mp4')).toEqual({ kind: 'file', url: '/videos/how-it-works.mp4' })
    expect(parseVideo('  ')).toBeNull()
    expect(parseVideo(undefined)).toBeNull()
  })
})

function card(source: VideoSource) {
  return render(
    <LangProvider initial="en">
      <VideoCard source={source} title="How it works" tone="ink" cover={null} />
    </LangProvider>,
  )
}

describe('VideoCard', () => {
  it('says the video is coming soon when there is none', () => {
    card(null)
    expect(screen.getByText('Video coming soon')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('loads YouTube (no-cookie) only after play is pressed', () => {
    const { container } = card({ kind: 'youtube', id: 'dQw4w9WgXcQ' })
    expect(container.querySelector('iframe')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Play video: How it works' }))
    expect(container.querySelector('iframe')!.getAttribute('src')).toContain('youtube-nocookie.com/embed/dQw4w9WgXcQ')
  })

  it('plays a video file with controls', () => {
    const { container } = card({ kind: 'file', url: '/videos/how.mp4' })
    fireEvent.click(screen.getByRole('button', { name: 'Play video: How it works' }))
    const video = container.querySelector('video')!
    expect(video.getAttribute('src')).toBe('/videos/how.mp4')
    expect(video.hasAttribute('controls')).toBe(true)
  })
})
