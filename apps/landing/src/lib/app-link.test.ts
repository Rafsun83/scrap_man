import { describe, expect, it } from 'vitest'
import { parseAppLink, PLANNED_PLAY_STORE_URL } from './app-link'

describe('parseAppLink', () => {
  it('is a demo of the planned listing until a link is set', () => {
    expect(parseAppLink(undefined)).toEqual({ url: PLANNED_PLAY_STORE_URL, demo: true })
    expect(parseAppLink('  ')).toEqual({ url: PLANNED_PLAY_STORE_URL, demo: true })
    expect(parseAppLink('not a link')).toEqual({ url: PLANNED_PLAY_STORE_URL, demo: true })
    expect(PLANNED_PLAY_STORE_URL).toBe('https://play.google.com/store/apps/details?id=com.bhangariwala')
  })

  it('goes live with an http(s) link', () => {
    const url = 'https://play.google.com/store/apps/details?id=com.bhangariwala&hl=bn'
    expect(parseAppLink(` ${url} `)).toEqual({ url, demo: false })
  })
})
