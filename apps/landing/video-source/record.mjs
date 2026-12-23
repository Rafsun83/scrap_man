// Records video-source/how-it-works.html to public/videos/how-it-works.mp4 with headless Google Chrome.
//   node video-source/record.mjs                  record the video (takes as long as the video, about 36 s)
//   node video-source/record.mjs --stills 5,12    save PNG stills of those seconds to video-source/stills/
// Run from apps/landing. Chrome must be installed as `google-chrome` (or set CHROME=/path/to/chrome).
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join, normalize } from 'node:path'

const root = process.cwd()
const types = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.js': 'text/javascript' }
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '')
  let body
  try {
    body = readFileSync(join(root, path))
  } catch {
    return res.writeHead(404).end()
  }
  res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(body)
}).listen(0)
const port = server.address().port

const profile = mkdtempSync(join(tmpdir(), 'bw-video-'))
const chrome = spawn(process.env.CHROME ?? 'google-chrome', [
  '--headless=new', '--remote-debugging-port=9399', '--no-first-run', `--user-data-dir=${profile}`,
  '--window-size=1280,720', '--autoplay-policy=no-user-gesture-required', 'about:blank',
], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let tabs
for (let i = 0; i < 100 && !tabs?.length; i++) {
  try { tabs = await (await fetch('http://127.0.0.1:9399/json')).json() } catch { await sleep(200) }
}
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r))
let id = 0
const wait = new Map()
ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id) } })
const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const evaluate = async (expression) => {
  const d = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (d.result?.exceptionDetails) throw new Error(JSON.stringify(d.result.exceptionDetails))
  return d.result.result.value
}

await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false })
await send('Page.navigate', { url: `http://127.0.0.1:${port}/video-source/how-it-works.html?record` })
await sleep(2500)

const stills = process.argv.includes('--stills') ? process.argv[process.argv.indexOf('--stills') + 1].split(',') : null
try {
  if (stills) {
    mkdirSync('video-source/stills', { recursive: true })
    for (const s of stills) {
      await evaluate(`(async () => { location.hash = 't=${s}'; await window.preview() })()`)
      await sleep(200)
      const shot = await send('Page.captureScreenshot', { format: 'png' })
      writeFileSync(`video-source/stills/t${s}.png`, Buffer.from(shot.result.data, 'base64'))
      console.log(`video-source/stills/t${s}.png`)
    }
  } else {
    const b64 = await evaluate('window.record()')
    mkdirSync('public/videos', { recursive: true })
    writeFileSync('public/videos/how-it-works.mp4', Buffer.from(b64, 'base64'))
    console.log(`public/videos/how-it-works.mp4 (${Math.round((b64.length * 3) / 4 / 1024)} KB)`)
  }
} finally {
  ws.close()
  const exited = new Promise((r) => chrome.once('exit', r))
  chrome.kill()
  await exited
  server.close()
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
