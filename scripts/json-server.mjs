import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import process from 'node:process'
import { finished } from 'node:stream/promises'

import { watch } from 'chokidar'
import { NormalizedAdapter } from 'json-server/lib/adapters/normalized-adapter.js'
import { Observer } from 'json-server/lib/adapters/observer.js'
import { createApp } from 'json-server/lib/app.js'
import { Low } from 'lowdb'
import { JSONFile } from 'lowdb/node'

import { listBackups, restore, rotateBackups, snapshot } from './backups.mjs'
import { contentFile as CONTENT_FILE } from './content.mjs'

const HOST = '127.0.0.1'
const PORT = Number(process.env.CONTENT_PORT ?? 3001)

const observer = new Observer(new NormalizedAdapter(new JSONFile(CONTENT_FILE)))
const db = new Low(observer, {})

await db.read()

let isWriting = false

observer.onWriteStart = () => {
  isWriting = true

  const { homepage, projects } = db.data
  const published = new Set(projects.filter(project => !project.draft).map(project => project.id))

  homepage.projectIds = homepage.projectIds.filter(id => published.has(id))
}

observer.onWriteEnd = () => {
  isWriting = false
}

watch(CONTENT_FILE, { awaitWriteFinish: { stabilityThreshold: 200 } }).on('change', () => {
  if (isWriting) {
    return
  }

  db.read().catch(error => {
    console.error(`Не удалось перечитать content/portfolio.json: ${error.message}`)
  })
})

const app = createApp(db, { logger: false })
let writes = Promise.resolve()

const send = (res, status, data) => {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify(data))
}

const version = value => '"' + createHash('sha256').update(JSON.stringify(value)).digest('hex') + '"'

async function write(req, res) {
  await db.read()
  const [, collection, id] = new URL(req.url, 'http://localhost').pathname.split('/')
  if (collection === 'backups') {
    if (req.method !== 'POST' || req.headers['if-match'] !== version(db.data)) {
      return send(res, 412, { error: 'Данные уже изменены' })
    }
    await restore(db, id)
    await rotateBackups()
    return send(res, 200, { restored: true })
  }

  const records = db.data[collection]
  const current = Array.isArray(records) ? records.find(item => item.id === id) : records

  if (req.method !== 'POST' && (!current || req.headers['if-match'] !== version(current))) {
    return send(res, 412, { error: 'Данные уже изменены или удалены' })
  }

  const action = { POST: 'Создание', PUT: 'Изменение', PATCH: 'Изменение', DELETE: 'Удаление' }[req.method]
  const target =
    collection === 'homepage'
      ? 'Подборка'
      : current?.title || current?.name || (collection === 'skills' ? 'Навык' : 'Проект')

  await snapshot(db.data, `${action}: ${target}`)
  app.handler(req, res)
  await finished(res)
  await rotateBackups()
}

createServer((req, res) => {
  const origin = req.headers.origin
  if (origin && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    res.writeHead(403).end()
    return
  }

  if (req.method === 'GET' && req.url === '/backups/') {
    writes
      .then(listBackups)
      .then(entries => send(res, 200, { entries, version: version(db.data) }))
      .catch(() => send(res, 500, { error: 'Не удалось прочитать копии' }))
    return
  }
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    app.handler(req, res)
    return
  }

  // Проверка версии и запись должны выполняться последовательно даже при одновременных запросах.
  writes = writes
    .then(() => write(req, res))
    .catch(error => {
      console.error(error.message)
      if (!res.headersSent) {
        send(res, 500, { error: 'Не удалось сохранить данные' })
      }
    })
}).listen(PORT, HOST, () => {
  console.log(`json-server: http://${HOST}:${PORT}/ — content/portfolio.json`)
})
