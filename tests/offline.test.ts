import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

const worker = await readFile(new URL('../scripts/worker.js', import.meta.url), 'utf8')
const scope = 'https://example.test/android-mastery/'
const files = ['index.html', 'assets/lesson.js', 'assets/style.css', 'manifest.webmanifest']

function start({ broken = '', previous = [] as string[] } = {}) {
  const listeners = new Map<string, (event: Record<string, unknown>) => void>()
  const stored = new Map(previous.map(name => [name, new Map<string, string>()]))
  const network = new Map(files.map(name => [scope + name, name]))
  const cacheName = `android-mastery:${scope}:new`
  let networkEnabled = true
  let activated = false
  const getUrl = (request: string | { url: string }) => typeof request === 'string' ? request : request.url

  runInNewContext(worker, {
    build: 'new',
    files,
    self: {
      registration: { scope },
      clients: { claim: () => Promise.resolve() },
      skipWaiting: () => { activated = true; return Promise.resolve() },
      addEventListener: (name: string, action: (event: Record<string, unknown>) => void) => listeners.set(name, action),
    },
    caches: {
      keys: () => Promise.resolve([...stored.keys()]),
      delete: (name: string) => Promise.resolve(stored.delete(name)),
      open: async (name: string) => {
        if (!stored.has(name)) stored.set(name, new Map())
        const cache = stored.get(name)!
        return {
          async addAll(requests: Request[]) {
            for (const request of requests) {
              if (request.url === scope + broken || !network.has(request.url)) throw new Error('Mất tài nguyên')
              cache.set(request.url, network.get(request.url)!)
            }
          },
          match: (request: string | Request) => Promise.resolve(cache.get(getUrl(request))),
        }
      },
    },
    fetch: async (request: string | Request) => {
      if (!networkEnabled) throw new Error('Offline')
      return network.get(getUrl(request))
    },
    Request,
    URL,
  })

  function dispatch(name: string, event = {}) {
    let result: Promise<unknown> | undefined
    const capture = (promise: Promise<unknown>) => { result = promise }
    listeners.get(name)!({ ...event, waitUntil: capture, respondWith: capture })
    return result
  }
  return { cacheName, stored, dispatch, isActivated: () => activated, disconnect: () => { networkEnabled = false } }
}

test('precache phục vụ điều hướng và tài nguyên dưới đường dẫn con khi mất mạng', async () => {
  const runtime = start()
  await runtime.dispatch('install')
  runtime.disconnect()
  const open = (path: string, mode = 'same-origin') => runtime.dispatch('fetch', {
    request: { method: 'GET', mode, url: scope + path },
  })
  assert.equal(await open('?from=roadmap', 'navigate'), 'index.html')
  assert.equal(await open('assets/lesson.js'), 'assets/lesson.js')
  assert.equal(await open('assets/style.css'), 'assets/style.css')
  assert.equal(runtime.dispatch('fetch', {
    request: { method: 'GET', mode: 'navigate', url: 'https://example.test/another/' },
  }), undefined)
})

test('tải dở xóa cache lỗi và giữ nguyên phiên bản đang hoạt động', async () => {
  const active = `android-mastery:${scope}:active`
  const runtime = start({ broken: 'assets/lesson.js', previous: [active] })
  await assert.rejects(runtime.dispatch('install')!)
  assert.equal(runtime.stored.has(runtime.cacheName), false)
  assert.equal(runtime.stored.has(active), true)
})

test('chờ yêu cầu cập nhật và giữ cache dự án khác nguyên vẹn', async () => {
  const old = `android-mastery:${scope}:old`
  const active = `android-mastery:${scope}:active`
  const other = 'unrelated-app'
  const runtime = start({ previous: [old, active, other] })
  await runtime.dispatch('install')
  assert.equal(runtime.isActivated(), false)
  await runtime.dispatch('message', { data: 'activate' })
  await runtime.dispatch('activate')
  assert.equal(runtime.isActivated(), true)
  assert.equal(runtime.stored.has(old), false)
  assert.equal(runtime.stored.has(active), true)
  assert.equal(runtime.stored.has(other), true)
})
