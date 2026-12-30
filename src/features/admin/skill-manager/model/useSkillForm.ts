import { useRouter } from 'next/navigation'
import { type ChangeEvent, type FormEvent, useState } from 'react'

import {
  type ISkill,
  parseIconInput,
  SKILL_ICON_VIEW_BOX,
  skillsApi,
  type TSkillCategory,
  type TSkillDraft,
  type TSkillLevel,
} from '@/entities/main/skill'
import { getFormString, showWriteError, swalConfirm, swalError, swalSuccess } from '@/shared/lib'
import { UNSAVED_CHANGES_MESSAGE, useUnsavedChangesGuard } from '@/shared/lib/hooks'

import type { TSkillFormMode } from './types'

const DEFAULT_ICON_COLOR = '#5c62ec'

export const useSkillForm = (skill?: ISkill, mode: TSkillFormMode = 'edit') => {
  const [iconPath, setIconPath] = useState(skill?.iconPath ?? '')
  const [iconViewBox, setIconViewBox] = useState(skill?.iconViewBox ?? SKILL_ICON_VIEW_BOX)
  const [iconColor, setIconColor] = useState(skill?.iconColor ?? DEFAULT_ICON_COLOR)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDirty, setIsDirty] = useState(false)

  const [original] = useState(skill)
  const router = useRouter()

  const isCreate = mode === 'create'

  useUnsavedChangesGuard(isDirty && !isSubmitting)

  const markDirty = () => setIsDirty(true)

  const handleIconPathChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const { path, viewBox } = parseIconInput(e.target.value)

    setIconPath(path)
    setIconViewBox(viewBox)
  }

  const handleIconColorChange = (e: ChangeEvent<HTMLInputElement>) => {
    setIconColor(e.target.value)
  }

  const handleFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (isSubmitting) {
      return
    }

    const data = new FormData(e.currentTarget)
    const name = getFormString(data, 'name').trim()
    const description = getFormString(data, 'description').trim()

    if (!name || !description) {
      await swalError('Заполните поле', !name ? 'Укажите название' : 'Добавьте описание')

      return
    }

    // Флаг снимаем только в catch: после успеха уходим со страницы, и до
    // перехода форма должна оставаться заблокированной.
    setIsSubmitting(true)

    try {
      const skillData: TSkillDraft = {
        name,
        nameEn: getFormString(data, 'nameEn').trim() || undefined,
        descriptionEn: getFormString(data, 'descriptionEn').trim() || undefined,
        description,
        category: getFormString(data, 'category') as TSkillCategory,
        level: getFormString(data, 'level') as TSkillLevel,
        iconPath,
        iconColor,
        iconViewBox,
      }

      if (isCreate) {
        await skillsApi.addSkill(skillData)
        await swalSuccess('Создано!', 'Навык успешно создан')
      } else if (original) {
        await skillsApi.updateSkill({ ...skillData, id: original.id }, original)
        await swalSuccess('Сохранено!', 'Изменения сохранены')
      }

      router.push('/admin/skills/')
    } catch (error) {
      setIsSubmitting(false)
      await showWriteError(error, 'Не удалось сохранить навык')
    }
  }

  const handleCancelClick = async () => {
    if (isDirty) {
      const result = await swalConfirm(UNSAVED_CHANGES_MESSAGE, '', 'Уйти')

      if (!result.isConfirmed) {
        return
      }
    }

    router.push('/admin/skills/')
  }

  return {
    isCreate,
    isSubmitting,
    iconPath,
    iconViewBox,
    iconColor,
    handleIconPathChange,
    handleIconColorChange,
    markDirty,
    handleFormSubmit,
    handleCancelClick,
  }
}
