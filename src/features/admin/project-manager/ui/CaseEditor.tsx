import { useEffect, useRef } from 'react'
import { FiChevronDown, FiChevronLeft, FiChevronRight, FiChevronUp, FiTrash2, FiX } from 'react-icons/fi'

import { ACCEPTED_IMAGE_TYPES, IMAGE_ACCEPT, MAX_IMAGE_SIZE, PROJECT_IMAGES_URL } from '@/shared/config'
import { swalConfirm, swalError } from '@/shared/lib'
import { Button, EnglishFields } from '@/shared/ui/admin'

import type { IEditableBlock } from '../model/types'
import styles from './CaseEditor.module.scss'

interface ICaseEditorProps {
  blocks: IEditableBlock[]
  onChange: (blocks: IEditableBlock[]) => void
}

interface IAttachmentsProps {
  items: IEditableBlock['attachments']
  onChange: (items: IEditableBlock['attachments']) => void
}

const Preview = ({ item }: { item: string | File }) => {
  const ref = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (typeof item === 'string' || !ref.current) {
      return
    }

    const url = URL.createObjectURL(item)
    ref.current.src = url

    return () => URL.revokeObjectURL(url)
  }, [item])

  return <img ref={ref} alt="" src={typeof item === 'string' ? PROJECT_IMAGES_URL + item : undefined} />
}

const Attachments = ({ items, onChange }: IAttachmentsProps) => {
  const add = (files: FileList) => {
    const next = Array.from(files)
    if (next.some(file => !ACCEPTED_IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE)) {
      void swalError('Проверьте скриншоты', 'Подойдут JPEG, PNG, WebP, AVIF или GIF до 5 МБ каждый')

      return
    }
    onChange([...items, ...next])
  }

  const move = (from: number, to: number) => {
    const next = [...items]
    next.splice(to, 0, ...next.splice(from, 1))
    onChange(next)
  }

  return (
    <details open={items.length > 0}>
      <summary>
        <FiChevronRight />
        Скриншоты{items.length ? ` (${items.length})` : ' (необязательно)'}
      </summary>
      <div className={styles.attachments}>
        {items.map((item, index) => (
          <div className={styles.thumbnail} key={index}>
            <Preview item={item} />
            <div>
              <Button
                variant="ghost"
                size="sm"
                disabled={!index}
                aria-label={`Скриншот ${index + 1} левее`}
                onClick={() => move(index, index - 1)}
              >
                <FiChevronLeft />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={index === items.length - 1}
                aria-label={`Скриншот ${index + 1} правее`}
                onClick={() => move(index, index + 1)}
              >
                <FiChevronRight />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Убрать скриншот ${index + 1}`}
                onClick={() => onChange(items.filter((_, i) => index !== i))}
              >
                <FiX />
              </Button>
            </div>
          </div>
        ))}
        <label
          className={styles.upload}
          onDragOver={event => event.preventDefault()}
          onDrop={event => {
            event.preventDefault()
            add(event.dataTransfer.files)
          }}
        >
          Перетащите файлы или выберите на компьютере
          <input
            type="file"
            multiple
            accept={IMAGE_ACCEPT}
            onChange={event => {
              if (event.target.files) {
                add(event.target.files)
              }
              event.target.value = ''
            }}
          />
        </label>
      </div>
    </details>
  )
}

export const CaseEditor = ({ blocks, onChange }: ICaseEditorProps) => {
  const move = (from: number, to: number) => {
    const next = [...blocks]
    next.splice(to, 0, ...next.splice(from, 1))
    onChange(next)
  }

  const remove = async (block: IEditableBlock) => {
    if (block.title || block.text || block.titleEn || block.textEn || block.attachments.length) {
      const result = await swalConfirm('Удалить блок?', block.title, 'Удалить')
      if (!result.isConfirmed) {
        return
      }
    }
    onChange(blocks.filter(item => item !== block))
  }

  return (
    <section className={styles.editor} aria-label="Блоки кейса">
      <h2>Блоки кейса</h2>
      <p>Появятся под описанием проекта в указанном порядке. Можно оставить пустым.</p>
      <datalist id="case-titles">
        {['Задача', 'Реализация', 'Функциональность', 'Сложности', 'Результат'].map(title => (
          <option value={title} key={title} />
        ))}
      </datalist>
      {blocks.map((block, index) => {
        const update = (patch: Partial<IEditableBlock>) =>
          onChange(blocks.map(item => (item === block ? { ...block, ...patch } : item)))
        const number = index + 1

        return (
          <div className={styles.row} key={block.key}>
            <details open={block.key.startsWith('new-')}>
              <summary>
                <FiChevronRight />
                {number}. {block.title || 'Новый блок'}
              </summary>
              <div className={styles.fields}>
                <label>
                  Заголовок
                  <input
                    required
                    list="case-titles"
                    value={block.title}
                    placeholder="Выберите или напишите свой"
                    onChange={event => update({ title: event.target.value })}
                  />
                </label>
                <label>
                  Текст
                  <textarea
                    required
                    value={block.text}
                    onChange={event => update({ text: event.target.value })}
                  />
                </label>
                <EnglishFields
                  kind="block"
                  title={block.titleEn ?? ''}
                  text={block.textEn ?? ''}
                  onTitleChange={titleEn => update({ titleEn })}
                  onTextChange={textEn => update({ textEn })}
                />
                <Attachments items={block.attachments} onChange={attachments => update({ attachments })} />
              </div>
            </details>
            <div className={styles.controls}>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Блок ${number} выше`}
                disabled={!index}
                onClick={() => move(index, index - 1)}
              >
                <FiChevronUp />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Блок ${number} ниже`}
                disabled={number === blocks.length}
                onClick={() => move(index, index + 1)}
              >
                <FiChevronDown />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Удалить блок ${number}`}
                onClick={() => remove(block)}
              >
                <FiTrash2 />
              </Button>
            </div>
          </div>
        )
      })}
      <Button
        variant="secondary"
        onClick={() =>
          onChange([...blocks, { key: 'new-' + crypto.randomUUID(), title: '', text: '', attachments: [] }])
        }
      >
        Добавить блок
      </Button>
    </section>
  )
}
