import { copyFile, mkdir, mkdtemp, readdir, rename, rm, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { imagesDir, inspectContent, readContent, validateContent } from './content.mjs'

const root = path.resolve('.portfolio-backups')
const limit = 5
const validId = /^\d{13}-[\w-]{6}$/

export async function listBackups() {
  await mkdir(root, { recursive: true })
  const ids = (await readdir(root))
    .filter(id => validId.test(id))
    .sort()
    .reverse()

  const entries = []
  for (const id of ids) {
    try {
      const info = await readContent(path.join(root, id, 'info.json'))
      entries.push({ ...info, id, created: Number(id.slice(0, 13)) })
    } catch (error) {
      console.warn('Не удалось прочитать описание копии', id, error.message)
    }
  }

  return entries
}

export async function snapshot(data, action) {
  const { images, errors } = inspectContent(data)
  let incomplete = errors.length > 0

  await mkdir(root, { recursive: true })
  const staging = await mkdtemp(path.join(root, '.pending-'))
  const created = Date.now()
  const id = `${created}-${staging.slice(-6)}`
  try {
    for (const name of images) {
      try {
        await copyFile(path.join(imagesDir, name), path.join(staging, name))
      } catch (error) {
        if (error.code !== 'ENOENT') {
          throw error
        }
        // Пропавшая обложка не должна блокировать восстановление из целой копии.
        incomplete = true
      }
    }
    const info = { action, incomplete, projects: data.projects.length, skills: data.skills.length }
    await writeFile(path.join(staging, 'info.json'), JSON.stringify(info))
    await writeFile(path.join(staging, 'portfolio.json'), JSON.stringify(data, null, 2))
    await rename(staging, path.join(root, id))
  } catch (error) {
    await rm(staging, { recursive: true, force: true })
    throw error
  }
}

export async function rotateBackups() {
  const entries = await listBackups()
  for (const { id } of entries.slice(limit)) {
    if (validId.test(id)) {
      await rm(path.join(root, id), { recursive: true })
    }
  }
}

export async function restore(db, id) {
  if (!validId.test(id)) {
    throw new Error('Неверный номер копии')
  }
  const folder = path.join(root, id)
  const data = await readContent(path.join(folder, 'portfolio.json'))
  const images = await validateContent(data, folder)
  const current = db.data
  const previous = inspectContent(current).images

  await snapshot(current, 'До восстановления')
  await mkdir(imagesDir, { recursive: true })
  for (const name of images) {
    await copyFile(path.join(folder, name), path.join(imagesDir, name))
  }
  db.data = data
  try {
    await db.write()
  } catch (error) {
    db.data = current
    throw error
  }

  for (const name of previous) {
    if (!images.has(name) && /^[a-z0-9-]+-[0-9a-f]{6,16}(-card)?\.webp$/.test(name)) {
      await unlink(path.join(imagesDir, name)).catch(error => console.warn(error.message))
    }
  }
}
