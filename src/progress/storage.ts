import { emptyProgress, migrateProgress, progressSchema, type ChangeProgress, type Progress } from './model.ts'

const dbName = 'android-mastery'
const storeName = 'progress'
const stateKey = 'state'

export function openProgress(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1)
    let blocked = false
    request.onupgradeneeded = event => {
      if (event.oldVersion === 0) request.result.createObjectStore(storeName)
    }
    request.onerror = () => reject(request.error)
    request.onblocked = () => {
      blocked = true
      reject(new Error('Hãy đóng tab Android Mastery khác rồi tải lại trang.'))
    }
    request.onsuccess = () => {
      if (blocked) {
        request.result.close()
        return
      }
      request.result.onversionchange = () => request.result.close()
      resolve(request.result)
    }
  })
}

export function readProgress(db: IDBDatabase): Promise<Progress> {
  return new Promise((resolve, reject) => {
    const request = db.transaction(storeName, 'readonly').objectStore(storeName).get(stateKey)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      try {
        resolve(request.result === undefined ? emptyProgress() : migrateProgress(request.result))
      } catch (error) {
        reject(error)
      }
    }
  })
}

export function writeProgress(db: IDBDatabase, change: ChangeProgress): Promise<Progress> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    const request = store.get(stateKey)
    let next: Progress
    transaction.oncomplete = () => resolve(next)
    transaction.onabort = () => reject(transaction.error ?? new Error('Thay đổi đã bị hủy.'))
    request.onsuccess = () => {
      try {
        next = progressSchema.parse(change(request.result === undefined ? emptyProgress() : migrateProgress(request.result)))
        store.put(next, stateKey)
      } catch (error) {
        transaction.abort()
        reject(error)
      }
    }
  })
}

export function parseBackup(raw: string) {
  return migrateProgress(JSON.parse(raw))
}

export function replaceProgress(db: IDBDatabase, replacement: Progress): Promise<Progress> {
  return new Promise((resolve, reject) => {
    const state = progressSchema.parse(replacement)
    const transaction = db.transaction(storeName, 'readwrite')
    transaction.oncomplete = () => resolve(state)
    transaction.onabort = () => reject(transaction.error ?? new Error('Thay đổi đã bị hủy.'))
    transaction.objectStore(storeName).put(state, stateKey)
  })
}
