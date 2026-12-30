import { readdir, unlink } from 'node:fs/promises'
import path from 'node:path'

import { inspectContent, readContent } from './content.mjs'

const data = await readContent()
const projects = data.projects.filter(project => !project.draft)
const { images, errors } = inspectContent({ ...data, projects })
if (errors.length) {
  throw new Error(errors.join('\n'))
}

// Next копирует public целиком. Фильтруем только готовый экспорт.
const directory = path.resolve('out/img/projects')
const files = await readdir(directory)
for (const name of images) {
  if (!files.includes(name)) {
    throw new Error(`В сборке нет изображения ${name}`)
  }
}

for (const name of files) {
  if (!images.has(name)) {
    await unlink(path.join(directory, name))
  }
}

console.log(
  `Опубликовано проектов: ${projects.length}. Изображений в сборке: ${images.size}. Исключено: ${files.length - images.size}.`,
)
