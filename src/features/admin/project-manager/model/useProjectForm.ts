import { useRouter } from 'next/navigation'
import { type FormEvent, useEffect, useRef, useState } from 'react'

import {
  caseImages,
  type ICaseBlock,
  type IProject,
  type IProjectImage,
  projectsApi,
  type TProjectDraft,
} from '@/entities/main/project'
import {
  captureProjectImage,
  cleanupProjectImages,
  type IProjectImageNames,
  uploadCaseImage,
  uploadProjectImage,
} from '@/shared/api'
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_SIZE } from '@/shared/config'
import { getFormString, showWriteError, swalConfirm, swalError, swalSuccess } from '@/shared/lib'
import { UNSAVED_CHANGES_MESSAGE, useUnsavedChangesGuard } from '@/shared/lib/hooks'

import type { IEditableBlock, TImageTask, TProjectFormMode } from './types'

const IMAGE_BUSY_LABELS: Record<TImageTask, string> = {
  upload: 'Подготовка…',
  capture: 'Снимаю скриншот…',
}

const toggleOption = (previous: Set<string>, option: string) => {
  const next = new Set(previous)

  if (!next.delete(option)) {
    next.add(option)
  }

  return next
}

export const useProjectForm = (project?: IProject, mode: TProjectFormMode = 'edit') => {
  const [selectedTools, setSelectedTools] = useState<Set<string>>(new Set(project?.tools ?? []))
  const [selectedLibraries, setSelectedLibraries] = useState<Set<string>>(new Set(project?.libraries ?? []))
  const [image, setImage] = useState<IProjectImage>(project?.image ?? {})
  const [blocks, setBlocks] = useState<IEditableBlock[]>(() =>
    (project?.blocks ?? []).map((block, index) => ({
      title: block.title,
      text: block.text,
      titleEn: block.titleEn,
      textEn: block.textEn,
      key: String(index),
      attachments: caseImages(block),
    })),
  )
  const active = useRef(false)
  const [pendingCover, setPendingCover] = useState<{ file: File; url: string } | null>(null)
  const [imageTask, setImageTask] = useState<TImageTask | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDirty, setIsDirty] = useState(false)

  const [previewLink, setPreviewLink] = useState(project?.links?.preview ?? '')

  useEffect(() => {
    active.current = true

    return () => {
      active.current = false
    }
  }, [])

  useEffect(
    () => () => {
      if (pendingCover) {
        URL.revokeObjectURL(pendingCover.url)
      }
    },
    [pendingCover],
  )

  const [original] = useState(project)
  const router = useRouter()

  const isCreate = mode === 'create'
  const isImageBusy = imageTask !== null

  useUnsavedChangesGuard(isDirty && !isSubmitting)

  const markDirty = () => setIsDirty(true)

  const handleToolClick = (tool: string) => {
    markDirty()
    setSelectedTools(previous => toggleOption(previous, tool))
  }

  const handleLibraryClick = (library: string) => {
    markDirty()
    setSelectedLibraries(previous => toggleOption(previous, library))
  }

  const runImageTask = async (task: TImageTask, load: () => Promise<File>, failureTitle: string) => {
    if (isImageBusy) {
      return
    }

    setImageTask(task)

    try {
      const file = await load()

      if (file.size > MAX_IMAGE_SIZE) {
        throw new Error(`Максимум ${MAX_IMAGE_SIZE / 1024 / 1024} МБ`)
      }

      const bitmap = await createImageBitmap(file)
      bitmap.close()

      if (!active.current) {
        return
      }

      setPendingCover({ file, url: URL.createObjectURL(file) })
      markDirty()
    } catch (error) {
      if (!active.current) {
        return
      }

      const reason = error instanceof Error ? error.message : 'Попробуйте ещё раз'

      await swalError(failureTitle, reason)
    } finally {
      setImageTask(null)
    }
  }

  const handleImageSelect = async (file: File) => {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      await swalError('Не тот формат', 'Подойдут JPEG, PNG, WebP, AVIF или GIF')

      return
    }

    await runImageTask('upload', async () => file, 'Не удалось загрузить')
  }

  const handleImageCapture = async () => {
    const url = previewLink.trim()

    if (!url) {
      await swalError('Нет ссылки', 'Скриншот снимается со «Ссылки на проект» — заполните её')

      return
    }

    await runImageTask('capture', () => captureProjectImage(url), 'Не удалось снять скриншот')
  }

  const handleImageRemove = () => {
    setPendingCover(null)
    setImage({})
    markDirty()
  }

  const handleFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (isSubmitting || isImageBusy) {
      return
    }

    const data = new FormData(e.currentTarget)
    const title = getFormString(data, 'title').trim()
    const description = getFormString(data, 'description').trim()

    if (!title || !description) {
      await swalError('Заполните поле', !title ? 'Укажите название' : 'Добавьте описание')

      return
    }

    if (!pendingCover && !image.main && !image.preview) {
      await swalError('Нет обложки', 'Перетащите картинку или снимите скриншот сайта')

      return
    }

    const incomplete = blocks.findIndex(block => !block.title.trim() || !block.text.trim())
    if (incomplete !== -1) {
      await swalError(`Блок ${incomplete + 1}`, 'Заполните заголовок и текст или удалите блок')

      return
    }

    setIsSubmitting(true)
    const newImages: string[] = []
    let uploaded: IProjectImageNames | undefined

    try {
      if (pendingCover) {
        uploaded = await uploadProjectImage(pendingCover.file)
      }

      const savedBlocks: ICaseBlock[] = []
      for (const block of blocks) {
        const images: string[] = []
        for (const attachment of block.attachments) {
          if (typeof attachment === 'string') {
            images.push(attachment)
          } else {
            const name = await uploadCaseImage(attachment)
            newImages.push(name)
            images.push(name)
          }
        }
        savedBlocks.push({
          title: block.title.trim(),
          text: block.text.trim(),
          titleEn: block.titleEn?.trim() || undefined,
          textEn: block.textEn?.trim() || undefined,
          ...(images.length ? { images } : {}),
        })
      }

      const projectData: TProjectDraft = {
        ...(savedBlocks.length ? { blocks: savedBlocks } : {}),
        title,
        titleEn: getFormString(data, 'titleEn').trim() || undefined,
        descriptionEn: getFormString(data, 'descriptionEn').trim() || undefined,
        stack: getFormString(data, 'stack'),
        description,
        tools: [...selectedTools],
        ...(selectedLibraries.size > 0 ? { libraries: [...selectedLibraries] } : {}),
        image: uploaded ?? image,
        links: {
          gitHub: getFormString(data, 'github').trim(),
          preview: previewLink.trim(),
        },
        ...(data.get('draft') ? { draft: true } : {}),
      }

      if (isCreate) {
        await projectsApi.addProject(projectData)
        await swalSuccess('Создано!', 'Проект успешно создан')
      } else if (original) {
        await projectsApi.updateProject({ ...projectData, id: original.id }, original)
        await cleanupProjectImages(
          [
            original.image?.main,
            original.image?.preview,
            ...(original.blocks ?? []).flatMap(caseImages),
          ].filter(name => name !== projectData.image.main && name !== projectData.image.preview),
        )
        await swalSuccess('Сохранено!', 'Изменения сохранены')
      }

      router.push('/admin/projects/')
    } catch (error) {
      if (uploaded) {
        newImages.push(uploaded.main, uploaded.preview)
      }

      await cleanupProjectImages(newImages)
      setIsSubmitting(false)
      await showWriteError(error, 'Не удалось сохранить проект')
    }
  }

  const handleCancelClick = async () => {
    if (isDirty) {
      const result = await swalConfirm(UNSAVED_CHANGES_MESSAGE, '', 'Уйти')

      if (!result.isConfirmed) {
        return
      }
    }

    router.push('/admin/projects/')
  }

  return {
    blocks,
    updateBlocks: (next: IEditableBlock[]) => {
      markDirty()
      setBlocks(next)
    },
    isCreate,
    isSubmitting,
    image,
    pendingCover,
    isImageBusy,
    imageBusyLabel: imageTask ? IMAGE_BUSY_LABELS[imageTask] : undefined,
    previewLink,
    setPreviewLink,
    markDirty,
    handleImageSelect,
    handleImageCapture,
    handleImageRemove,
    selectedTools,
    handleToolClick,
    selectedLibraries,
    handleLibraryClick,
    handleFormSubmit,
    handleCancelClick,
  }
}
