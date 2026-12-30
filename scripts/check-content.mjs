import process from 'node:process'

import { readContent, validateContent } from './content.mjs'

try {
  const data = await readContent()
  const images = await validateContent(data)
  console.log(`Проекты: ${data.projects.length}, навыки: ${data.skills.length}, изображения: ${images.size}`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
