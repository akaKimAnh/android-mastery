import { vi } from './ui/vi.ts'
import { useEffect, useState } from 'react'

export function useOffline() {
  const [offline, setOffline] = useState<string>(import.meta.env.PROD ? vi.offline.preparing : vi.offline.development)
  const [waiting, setWaiting] = useState<ServiceWorker>()
  useEffect(() => {
    if (!import.meta.env.PROD) return
    if (!('serviceWorker' in navigator)) {
      setOffline(vi.offline.unsupported)
      return
    }
    const serviceWorker = navigator.serviceWorker
    let disposed = false
    let registration: ServiceWorkerRegistration | undefined
    const listeners = new Map<ServiceWorker, () => void>()
    const onController = () => {
      setWaiting(undefined)
      setOffline(vi.offline.ready)
    }
    if (serviceWorker.controller) onController()
    const onUpdate = () => {
      const worker = registration?.installing
      if (!worker) return
      const onState = () => {
        if (worker.state === 'installed' && serviceWorker.controller) setWaiting(worker)
        if (worker.state === 'redundant' && !serviceWorker.controller) setOffline(vi.offline.incomplete)
      }
      listeners.set(worker, onState)
      worker.addEventListener('statechange', onState)
      onState()
    }
    serviceWorker.addEventListener('controllerchange', onController)
    serviceWorker.register(new URL('sw.js', document.baseURI)).then(async result => {
      if (disposed) return
      registration = result
      if (result.waiting) setWaiting(result.waiting)
      result.addEventListener('updatefound', onUpdate)
      onUpdate()
      await serviceWorker.ready
      if (!disposed && serviceWorker.controller) setOffline(vi.offline.ready)
    }).catch(() => { if (!disposed && !serviceWorker.controller) setOffline(vi.offline.incomplete) })
    return () => {
      disposed = true
      serviceWorker.removeEventListener('controllerchange', onController)
      registration?.removeEventListener('updatefound', onUpdate)
      for (const [worker, listener] of listeners) worker.removeEventListener('statechange', listener)
    }
  }, [])

  return { offline, update: waiting ? () => {
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true })
    waiting.postMessage('activate')
  } : undefined }
}
