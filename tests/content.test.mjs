import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { inspectContent, readContent, validateContent } from '../scripts/content.mjs'

test('Проверка контента не пропускает некорректные данные', async () => {
  const valid = await readContent()
  const cases = [
    [
      data => {
        data.projects[0].descriptionEn = 47
      },
      /английский перевод/,
    ],
    [
      data => {
        data.skills[0].nameEn = ' '
      },
      /английский перевод/,
    ],
    [
      data => {
        data.projects[0].blocks = [{ title: 'Пример', text: 'Текст', textEn: [] }]
      },
      /английский перевод блока/,
    ],
    [
      data => {
        data.projects[0].blocks = [{ title: 'Пример', text: 'Текст', images: ['ok.webp', '../bad.webp'] }]
      },
      /имя файла/,
    ],
    [
      data => {
        data.projects[0].blocks = [{ title: 'Задача', text: ' ' }]
      },
      /текст блока/,
    ],
    [
      data => {
        data.projects[0].blocks = [{ title: 'Задача', text: 'Пример', image: '../file.webp' }]
      },
      /имя файла/,
    ],
    [data => data.projects.push(data.projects[0]), /повторяющийся id/],
    [data => data.skills.push(data.skills[0]), /повторяющийся id/],
    [
      data => {
        data.projects[0].title = ' '
      },
      /заполните title/,
    ],
    [
      data => {
        data.projects[0].links.preview = 'wrong'
      },
      /неверная ссылка/,
    ],
    [
      data => {
        data.skills[0].category = 'other'
      },
      /группа навыка/,
    ],
    [
      data => {
        data.homepage.projectIds = ['missing-id']
      },
      /homepage/,
    ],
    [
      data => {
        data.homepage.projectIds = [data.projects[0].id]
        data.projects[0].draft = true
      },
      /homepage/,
    ],
    [
      data => {
        data.projects[0].image.main = '../file.webp'
      },
      /имя файла/,
    ],
  ]
  for (const [mutate, pattern] of cases) {
    const data = structuredClone(valid)
    mutate(data)
    assert.match(inspectContent(data).errors.join('\n'), pattern)
  }
})

test('Нет файла или обложка повреждена', async t => {
  const folder = await mkdtemp(path.join(os.tmpdir(), 'portfolio-images-'))
  t.after(() => rm(folder, { recursive: true, force: true }))
  const data = await readContent()
  const name = data.projects[0].image.main ?? data.projects[0].image.preview
  await assert.rejects(validateContent(data, folder), /отсутствует или повреждена/)
  await writeFile(path.join(folder, name), 'invalid')
  await assert.rejects(validateContent(data, folder), error => error.message.includes(name))
})
