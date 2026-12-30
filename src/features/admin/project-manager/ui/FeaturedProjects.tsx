import { useState } from 'react'
import { FiChevronLeft, FiChevronRight, FiX } from 'react-icons/fi'

import { FEATURED_LIMIT, projectsApi, type TProjectId } from '@/entities/main/project'
import { PROJECT_IMAGES_URL } from '@/shared/config'
import { showWriteError, swalSuccess } from '@/shared/lib'
import { useUnsavedChangesGuard } from '@/shared/lib/hooks'
import { Button } from '@/shared/ui/admin'

import type { IProjectListProps } from '../model/types'
import styles from './FeaturedProjects.module.scss'

export const FeaturedProjects = ({ initialProjects, featuredIds }: IProjectListProps) => {
  const available = initialProjects.filter(project => !project.draft)
  const [saved, setSaved] = useState(featuredIds)
  const [selection, setSelection] = useState(featuredIds)
  const [saving, setSaving] = useState(false)

  const visible = (ids: TProjectId[]) =>
    [...new Set(ids)].filter(id => available.some(project => project.id === id)).slice(0, FEATURED_LIMIT)
  const ids = visible(selection)
  const original = visible(saved)
  const dirty = ids.length !== original.length || ids.some((id, i) => original[i] !== id)
  const full = ids.length >= FEATURED_LIMIT

  useUnsavedChangesGuard(dirty && !saving)

  const toggle = (id: TProjectId) => {
    if (ids.includes(id)) {
      setSelection(ids.filter(item => item !== id))
    } else if (!full) {
      setSelection([...ids, id])
    }
  }

  const move = (from: number, to: number) => {
    const next = [...ids]
    next.splice(to, 0, ...next.splice(from, 1))
    setSelection(next)
  }

  const save = async () => {
    setSaving(true)
    try {
      const { projectIds } = await projectsApi.updateHomepage(ids, original)
      setSaved(projectIds)
      setSelection(projectIds)
      await swalSuccess('Подборка сохранена')
    } catch (error) {
      await showWriteError(error, 'Не удалось сохранить подборку')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="featured-title">
      <div className={styles.heading}>
        <h2 id="featured-title">На главной</h2>
        <span aria-live="polite">
          {ids.length} из {FEATURED_LIMIT}
        </span>
        <div className={styles.actions}>
          {dirty && (
            <Button variant="secondary" disabled={saving} onClick={() => setSelection(saved)}>
              Отменить
            </Button>
          )}
          <Button disabled={!dirty || saving} onClick={save}>
            {saving ? 'Сохранение…' : 'Сохранить подборку'}
          </Button>
        </div>
      </div>
      <p>
        Порядок карточек на сайте совпадает с порядком здесь. Чтобы заменить проект, сначала уберите его из
        подборки.
      </p>
      <ol className={styles.cards}>
        {ids.map((id, index) => {
          const project = available.find(item => item.id === id)!
          const cover = project.image.preview ?? project.image.main

          return (
            <li key={id}>
              {cover && <img src={PROJECT_IMAGES_URL + cover} alt="" />}
              <div className={styles.row}>
                <strong>
                  {index + 1}. {project.title}
                </strong>
                <button
                  disabled={saving || index === 0}
                  onClick={() => move(index, index - 1)}
                  aria-label={`Раньше: ${project.title}`}
                >
                  <FiChevronLeft />
                </button>
                <button
                  disabled={saving || index === ids.length - 1}
                  onClick={() => move(index, index + 1)}
                  aria-label={`Позже: ${project.title}`}
                >
                  <FiChevronRight />
                </button>
                <button
                  disabled={saving}
                  onClick={() => toggle(id)}
                  aria-label={`Убрать из подборки: ${project.title}`}
                >
                  <FiX />
                </button>
              </div>
            </li>
          )
        })}
      </ol>
      <fieldset className={styles.options} disabled={saving}>
        <legend>Показывать на главной</legend>
        {available.map(({ id, title }) => (
          <label key={id}>
            <input
              type="checkbox"
              checked={ids.includes(id)}
              disabled={full && !ids.includes(id)}
              onChange={() => toggle(id)}
            />
            {title}
          </label>
        ))}
        {!available.length && <p>Сначала опубликуйте проект.</p>}
      </fieldset>
    </section>
  )
}
