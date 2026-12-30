import { readFile } from 'node:fs/promises'
import path from 'node:path'

import sharp from 'sharp'

export const contentFile = path.resolve('content/portfolio.json')
export const imagesDir = path.resolve('public/img/projects')
export const readContent = async (file = contentFile) => JSON.parse(await readFile(file, 'utf8'))

const text = value => typeof value === 'string' && value.trim().length > 0
const list = value => Array.isArray(value) && value.every(text)
const validTranslations = (item, fields) =>
  fields.every(field => item?.[field] === undefined || text(item[field]))
const validId = id => (text(id) || Number.isSafeInteger(id)) && /^[\w-]+$/.test(String(id))
const validLink = value => {
  try {
    return text(value) && /^https?:\/\//i.test(value) && Boolean(new URL(value).hostname)
  } catch {
    return false
  }
}

export function inspectContent(data) {
  const errors = []
  const images = new Set()
  const published = new Set()
  for (const key of ['projects', 'skills']) {
    if (!Array.isArray(data?.[key])) {
      errors.push(`Отсутствует массив ${key}`)
      continue
    }

    const seen = new Set()
    for (const [index, item] of data[key].entries()) {
      const id = String(item?.id)
      const error = message => errors.push(`${key}[${index}] (${id}): ${message}`)
      if (!validId(item?.id) || seen.has(id)) {
        error('неверный или повторяющийся id')
      }
      seen.add(id)
      const required =
        key === 'skills'
          ? ['name', 'description', 'iconPath', 'iconColor']
          : ['title', 'stack', 'description']
      for (const field of required) {
        if (!text(item?.[field])) {
          error(`заполните ${field}`)
        }
      }

      if (!validTranslations(item, [key === 'skills' ? 'nameEn' : 'titleEn', 'descriptionEn'])) {
        error('проверьте английский перевод')
      }

      if (key === 'skills') {
        if (!['core', 'markup', 'tools'].includes(item?.category)) {
          error('неизвестная группа навыка')
        }
        if (!['базовый', 'практический', 'уверенный'].includes(item?.level)) {
          error('неизвестный уровень навыка')
        }
        continue
      }

      if (item?.draft !== undefined && typeof item.draft !== 'boolean') {
        error('draft должен быть логическим значением')
      }
      if (!item?.draft) {
        published.add(id)
      }
      if (!list(item?.tools) || (item?.libraries !== undefined && !list(item.libraries))) {
        error('проверьте tools и libraries')
      }
      if (!item?.links || typeof item.links !== 'object' || Array.isArray(item.links)) {
        error('отсутствует объект links')
      }
      for (const field of ['preview', 'gitHub']) {
        const value = item?.links?.[field]
        if (value !== undefined && value !== '' && !validLink(value)) {
          error(`неверная ссылка links.${field}`)
        }
      }

      if (!item?.image?.main && !item?.image?.preview) {
        error('нет обложки')
      }
      const names = [item?.image?.main, item?.image?.preview]
      if (item?.blocks !== undefined && !Array.isArray(item.blocks)) {
        error('blocks должен быть массивом')
      } else {
        for (const [position, block] of (item?.blocks ?? []).entries()) {
          if (!text(block?.title) || !text(block?.text)) {
            error(`заполните заголовок и текст блока ${position + 1}`)
          }
          if (!validTranslations(block, ['titleEn', 'textEn'])) {
            error(`проверьте английский перевод блока ${position + 1}`)
          }
          if (block?.images !== undefined && (!list(block.images) || block.image !== undefined)) {
            error(`проверьте изображения блока ${position + 1}`)
          } else {
            names.push(block?.image, ...(block?.images ?? []))
          }
        }
      }
      for (const name of names) {
        if (name === undefined) {
          continue
        }
        if (!text(name) || !/^[\w.-]+\.(webp|png|jpe?g|avif|gif)$/i.test(name)) {
          error('недопустимое имя файла изображения')
        } else {
          images.add(name)
        }
      }
    }
  }

  const ids = data?.homepage?.projectIds
  if (
    !Array.isArray(ids) ||
    ids.length > 3 ||
    new Set(ids.map(String)).size !== ids.length ||
    ids.some(id => !validId(id) || !published.has(String(id)))
  ) {
    errors.push('homepage.projectIds: выберите до трёх опубликованных проектов без повторов')
  }

  return { errors, images }
}

export async function validateContent(data, directory = imagesDir) {
  const { errors, images } = inspectContent(data)
  for (const name of images) {
    try {
      await sharp(path.join(directory, name), { failOn: 'warning' }).resize(1, 1).toBuffer()
    } catch {
      errors.push(`Обложка отсутствует или повреждена: ${name}`)
    }
  }
  if (errors.length) {
    throw new Error(errors.join('\n'))
  }

  return images
}
