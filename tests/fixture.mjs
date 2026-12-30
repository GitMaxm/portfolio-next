import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { cp, mkdtemp, rm, symlink } from 'node:fs/promises'
import { createServer } from 'node:net'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { setTimeout as sleep } from 'node:timers/promises'

const host = '127.0.0.1'

async function freePort() {
  const server = createServer().listen(0, host)
  await once(server, 'listening')
  const { port } = server.address()
  server.close()
  return port
}

async function start(cwd, args, env, url) {
  const child = spawn(process.execPath, args, { cwd, env: { ...process.env, ...env } })
  let log = ''
  for (const stream of [child.stdout, child.stderr]) {
    stream.on('data', chunk => {
      log = (log + chunk).slice(-3500)
    })
  }
  const stop = async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const closed = once(child, 'close')
      child.kill()
      await closed
    }
  }

  for (let attempt = 0; attempt < 100 && child.exitCode === null; attempt++) {
    await sleep(100)
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
      await response.text()
      if (response.ok && child.exitCode === null) {
        return stop
      }
      break
    } catch {
      continue
    }
  }

  await stop()
  throw new Error(`Не удалось запустить ${url}\n${log}`)
}

export async function fixture(t) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'portfolio-test-'))
  const stops = []
  t.after(async () => {
    for (const stop of stops.reverse()) {
      await stop()
    }
    await rm(dir, { recursive: true, force: true })
  })
  for (const file of [
    'content',
    'public',
    'scripts',
    'src',
    'tsconfig.json',
    'package.json',
    'next.config.mjs',
  ]) {
    await cp(file, path.join(dir, file), { recursive: true })
  }
  await symlink(path.resolve('node_modules'), path.join(dir, 'node_modules'), 'dir')
  const port = await freePort()
  const api = `http://${host}:${port}`
  const stopApi = await start(dir, ['scripts/json-server.mjs'], { CONTENT_PORT: port }, api + '/projects/')
  stops.push(stopApi)
  const webPort = await freePort()
  const base = `http://${host}:${webPort}`
  stops.push(
    await start(
      dir,
      ['node_modules/next/dist/bin/next', 'dev', '--webpack', '-H', host, '-p', String(webPort)],
      {
        NEXT_PUBLIC_CONTENT_API_URL: api,
        NEXT_PUBLIC_BASE_PATH: '',
        NEXT_TELEMETRY_DISABLED: '1',
      },
      base + '/admin/projects/',
    ),
  )

  return { dir, api, base, stopApi }
}
