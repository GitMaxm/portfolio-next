import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import test from 'node:test'
import { promisify } from 'node:util'

test('Сборка исключает черновики и сохраняет общие изображения', async t => {
  const cwd = await mkdtemp(path.join(os.tmpdir(), 'portfolio-export-'))
  t.after(() => rm(cwd, { recursive: true, force: true }))
  const output = path.join(cwd, 'out/img/projects')
  await mkdir(output, { recursive: true })
  await mkdir(path.join(cwd, 'content'))
  const files = ['cover.webp', 'shared.webp', 'draft.webp', 'gallery.webp', 'old.webp', 'unused.webp']
  await Promise.all(files.map(name => writeFile(path.join(output, name), name)))

  const common = { title: 'Тест', stack: 'React', description: 'Текст', tools: [], links: {} }
  const projects = [
    {
      ...common,
      id: 'public',
      image: { main: 'cover.webp' },
      blocks: [{ title: 'Кейс', text: 'Текст', images: ['shared.webp'] }],
    },
    {
      ...common,
      id: 'hidden',
      draft: true,
      image: { main: 'draft.webp', preview: 'shared.webp' },
      blocks: [
        { title: 'Кейс', text: 'Снимки', images: ['gallery.webp'] },
        { title: 'Кейс', text: 'Снимок', image: 'old.webp' },
      ],
    },
  ]
  await writeFile(
    path.join(cwd, 'content/portfolio.json'),
    JSON.stringify({ projects, skills: [], homepage: { projectIds: [] } }),
  )
  await promisify(execFile)(process.execPath, [path.resolve('scripts/filter-export.mjs')], { cwd })
  assert.deepEqual((await readdir(output)).sort(), ['cover.webp', 'shared.webp'])
})
