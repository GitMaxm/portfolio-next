import { mkdir } from 'node:fs/promises'
import path from 'node:path'

import sharp from 'sharp'

import { readContent } from './content.mjs'

const root = path.resolve('out/img')

async function resize(source, destination, width) {
  const output = path.join(root, destination)
  await mkdir(path.dirname(output), { recursive: true })
  const image = sharp(path.join(root, source), { animated: true }).resize({ width, withoutEnlargement: true })
  if (output.endsWith('.webp')) {
    image.webp({ quality: 92 })
  }
  await image.toFile(output)
}

await resize('about/me.webp', 'about/me-small.webp', 256)

const { projects } = await readContent()
for (const project of projects) {
  if (project.draft) {
    continue
  }
  const cover = project.image.preview ?? project.image.main
  await resize('projects/' + cover, 'cards/' + cover, 480)

  for (const block of project.blocks ?? []) {
    const images = block.images ?? (block.image ? [block.image] : [])
    for (const name of images) {
      await resize('projects/' + name, 'cases/' + name, 768)
      if (images.length > 1) {
        await resize('projects/' + name, 'thumbs/' + name, 192)
      }
    }
  }
}
