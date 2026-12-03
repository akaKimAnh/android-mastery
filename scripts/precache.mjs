import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = new URL('../dist/', import.meta.url)
const files = (await readdir(root, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile() && entry.name !== 'sw.js')
  .map(entry => relative(fileURLToPath(root), join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
  .sort()

const digest = createHash('sha256')
for (const name of files) digest.update(name).update(await readFile(new URL(name, root)))
const worker = await readFile(new URL('./worker.js', import.meta.url), 'utf8')
const version = digest.update(worker).digest('hex').slice(0, 16)
await writeFile(new URL('sw.js', root), `const files = ${JSON.stringify(files)};\nconst build = ${JSON.stringify(version)};\n${worker}`)
